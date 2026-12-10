const CBV_SCHEDULE_URL = 'https://cbv.com.br/volei-de-quadra/superliga-a-masculina'
const CACHE_DURATION_MS = 10 * 1000

let cachedMatches
let cacheUpdatedAt = 0

function extractBalancedObject(source, start) {
  let depth = 0
  let inString = false
  let escaped = false

  for (let index = start; index < source.length; index += 1) {
    const character = source[index]

    if (inString) {
      if (escaped) escaped = false
      else if (character === '\\') escaped = true
      else if (character === '"') inString = false
      continue
    }

    if (character === '"') inString = true
    else if (character === '{') depth += 1
    else if (character === '}') {
      depth -= 1
      if (depth === 0) return source.slice(start, index + 1)
    }
  }

  throw new Error('A resposta da CBV contém dados de jogos incompletos.')
}

function normalizeMatch(match) {
  const home = match.HomeTeam
  const away = match.GuestTeam
  const date = new Date(match.MatchDateTime)

  if (typeof home !== 'string' || typeof away !== 'string' || !Number.isFinite(date.getTime())) {
    throw new Error('A CBV retornou uma partida com campos inválidos.')
  }

  const homeIsSesi = home.includes('SESI BAURU')
  const statsUrl = Number.isInteger(match.HomeTeam_ID) && Number.isInteger(match.GuestTeam_ID)
    ? new URLSearchParams({
      home_color: '1297B2',
      away_color: '171D55',
      home_image: `https://assets.volleystation.com/website/teams/${match.HomeTeam_ID}/badge.png`,
      away_image: `https://assets.volleystation.com/website/teams/${match.GuestTeam_ID}/badge.png`,
    })
    : null
  const setScores = [1, 2, 3, 4, 5]
    .map(number => [match[`Set${number}Home`], match[`Set${number}Guest`]])
    .filter(([homeScore, awayScore]) => homeScore > 0 && awayScore > 0)
    .map(([homeScore, awayScore]) => `${homeScore}-${awayScore}`)
  const hasStarted = match.WonSetHome > 0 || match.WonSetGuest > 0 || setScores.length > 0
  const isFinished = match.isFinished === true || match.WonSetHome >= 3 || match.WonSetGuest >= 3
  const status = match.postponed
    ? 'postponed'
    : match.isLive === true
      ? 'live'
      : isFinished
        ? 'finished'
        : hasStarted
          ? 'live'
          : 'upcoming'

  return {
    id: String(match.ChampionshipMatch_ID),
    gameNumber: Number(match.MatchNumber),
    round: Number(match.Round_Number),
    date: match.MatchDateTime,
    venue: homeIsSesi ? 'Arena Paulo Skaf' : 'Fora de casa',
    city: homeIsSesi ? 'Bauru' : '',
    home,
    away,
    homeSets: Number(match.WonSetHome) || 0,
    awaySets: Number(match.WonSetGuest) || 0,
    status,
    source: `https://cbv.com.br/jogo/${match.ChampionshipMatch_ID}`,
    statsUrl: statsUrl
      ? `https://widgets.volleystation.com/team-stats/${match.ChampionshipMatch_ID}?${statsUrl}`
      : null,
    report: typeof match.report === 'string' ? match.report : null,
    sets: setScores,
  }
}

export function parseOfficialMatches(html) {
  const flightChunks = []

  for (const match of html.matchAll(/self\.__next_f\.push\(([\s\S]*?)\)<\/script>/g)) {
    const payload = JSON.parse(match[1])
    if (Array.isArray(payload) && payload[0] === 1 && typeof payload[1] === 'string') {
      flightChunks.push(payload[1])
    }
  }

  const flight = flightChunks.join('')
  if (!flight) throw new Error('A CBV não retornou os dados da tabela de jogos.')

  const key = '"matchesByRound":'
  const keyPosition = flight.indexOf(key)
  if (keyPosition < 0) throw new Error('Não foi possível localizar a tabela de jogos da CBV.')

  const start = flight.indexOf('{', keyPosition + key.length)
  if (start < 0) throw new Error('A tabela de jogos da CBV está vazia.')

  const groupedMatches = JSON.parse(extractBalancedObject(flight, start))
  const matches = Object.values(groupedMatches)
    .flat()
    .filter(match => match.HomeTeam?.includes('SESI BAURU') || match.GuestTeam?.includes('SESI BAURU'))
    .map(normalizeMatch)
    .sort((first, second) => Date.parse(first.date) - Date.parse(second.date))

  if (!matches.length) throw new Error('A CBV não retornou partidas do SESI Bauru.')
  return matches
}

export async function getOfficialMatches() {
  if (cachedMatches && Date.now() - cacheUpdatedAt < CACHE_DURATION_MS) {
    return { matches: cachedMatches, updatedAt: new Date(cacheUpdatedAt).toISOString() }
  }

  const response = await fetch(CBV_SCHEDULE_URL, { signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`A CBV respondeu com status ${response.status}.`)

  const matches = parseOfficialMatches(await response.text())
  cachedMatches = matches
  cacheUpdatedAt = Date.now()
  return { matches, updatedAt: new Date(cacheUpdatedAt).toISOString() }
}

export async function handleMatchesRequest(request, response) {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname
  if (pathname !== '/api/matches') return false

  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Content-Type', 'application/json; charset=utf-8')

  if (request.method !== 'GET') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET')
    response.end(JSON.stringify({ error: 'Método não permitido.' }))
    return true
  }

  try {
    response.end(JSON.stringify(await getOfficialMatches()))
  } catch (error) {
    console.error('Não foi possível atualizar a tabela de jogos da CBV.', error)
    response.statusCode = 502
    response.end(JSON.stringify({ error: 'Não foi possível atualizar os jogos da CBV.' }))
  }

  return true
}
