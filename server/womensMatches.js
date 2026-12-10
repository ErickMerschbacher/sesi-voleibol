const CBV_SCHEDULE_URL = 'https://cbv.com.br/volei-de-quadra/superliga-a-feminina'
const SESI_BAURU_TEAM_ID = 2253037
const CACHE_DURATION_MS = 60 * 60 * 1000

let cachedMatches
let cacheUpdatedAt = 0

function getFlightRows(html) {
  const chunks = []

  for (const match of html.matchAll(/self\.__next_f\.push\(([\s\S]*?)\)<\/script>/g)) {
    const payload = JSON.parse(match[1])
    if (Array.isArray(payload) && payload[0] === 1 && typeof payload[1] === 'string') {
      chunks.push(payload[1])
    }
  }

  const rows = new Map()
  for (const line of chunks.join('').split('\n')) {
    const row = line.match(/^([a-zA-Z0-9]+):(.*)$/s)
    if (!row || row[2].startsWith('I[')) continue

    try {
      rows.set(row[1], JSON.parse(row[2]))
    } catch {
      continue
    }
  }

  if (!rows.size) throw new Error('A CBV não retornou os dados da tabela feminina.')
  return rows
}

function findMatchesByRound(value) {
  if (!value || typeof value !== 'object') return null
  if (Array.isArray(value)) {
    for (const item of value) {
      const result = findMatchesByRound(item)
      if (result) return result
    }
    return null
  }

  if (value.matchesByRound && typeof value.matchesByRound === 'object') {
    return value.matchesByRound
  }

  for (const item of Object.values(value)) {
    const result = findMatchesByRound(item)
    if (result) return result
  }

  return null
}

function normalizeMatch(match) {
  const date = new Date(match.MatchDateTime)
  if (
    !Number.isInteger(match.ChampionshipMatch_ID)
    || !Number.isFinite(date.getTime())
    || typeof match.HomeTeam !== 'string'
    || typeof match.GuestTeam !== 'string'
  ) {
    throw new Error('A CBV retornou uma partida feminina com campos inválidos.')
  }

  const homeIsSesi = match.HomeTeam_ID === SESI_BAURU_TEAM_ID
  const setScores = [1, 2, 3, 4, 5]
    .map(number => [match[`Set${number}Home`], match[`Set${number}Guest`]])
    .filter(([homeScore, awayScore]) => homeScore > 0 && awayScore > 0)
    .map(([homeScore, awayScore]) => `${homeScore}-${awayScore}`)
  const status = match.postponed
    ? 'postponed'
    : match.isLive
      ? 'live'
      : match.isFinished || match.PointsHome > 0 || match.PointsGuest > 0
        ? 'finished'
        : 'upcoming'

  return {
    id: String(match.ChampionshipMatch_ID),
    gameNumber: Number(match.MatchNumber),
    round: Number(match.Round_Number),
    date: match.MatchDateTime,
    venue: homeIsSesi ? 'Arena Paulo Skaf' : 'Fora de casa',
    city: homeIsSesi ? 'Bauru' : '',
    home: match.HomeTeam,
    away: match.GuestTeam,
    isHome: homeIsSesi,
    homeSets: Number(match.WonSetHome) || 0,
    awaySets: Number(match.WonSetGuest) || 0,
    status,
    source: `https://cbv.com.br/jogo/${match.ChampionshipMatch_ID}`,
    sets: setScores,
  }
}

export function parseOfficialWomensMatches(html) {
  const rows = getFlightRows(html)
  let matchesByRound

  for (const row of rows.values()) {
    matchesByRound = findMatchesByRound(row)
    if (matchesByRound) break
  }

  if (!matchesByRound) throw new Error('Não foi possível localizar a tabela de jogos feminina da CBV.')

  const matches = Object.values(matchesByRound)
    .flat()
    .filter(match => match.HomeTeam_ID === SESI_BAURU_TEAM_ID || match.GuestTeam_ID === SESI_BAURU_TEAM_ID)
    .map(normalizeMatch)
    .sort((first, second) => Date.parse(first.date) - Date.parse(second.date))

  if (!matches.length) throw new Error('A CBV não retornou partidas do SESI Vôlei Bauru.')
  return matches
}

export async function getOfficialWomensMatches() {
  if (cachedMatches && Date.now() - cacheUpdatedAt < CACHE_DURATION_MS) {
    return {matches:cachedMatches, updatedAt:new Date(cacheUpdatedAt).toISOString()}
  }

  const response = await fetch(CBV_SCHEDULE_URL, {signal:AbortSignal.timeout(15_000)})
  if (!response.ok) throw new Error(`A CBV respondeu com status ${response.status}.`)

  const matches = parseOfficialWomensMatches(await response.text())
  cachedMatches = matches
  cacheUpdatedAt = Date.now()
  return {matches, updatedAt:new Date(cacheUpdatedAt).toISOString()}
}

export async function handleWomensMatchesRequest(request, response) {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname
  if (pathname !== '/api/womens-matches') return false

  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Content-Type', 'application/json; charset=utf-8')

  if (request.method !== 'GET') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET')
    response.end(JSON.stringify({error:'Método não permitido.'}))
    return true
  }

  try {
    response.end(JSON.stringify(await getOfficialWomensMatches()))
  } catch (error) {
    console.error('Não foi possível atualizar os jogos femininos da CBV.', error)
    response.statusCode = 502
    response.end(JSON.stringify({error:'Não foi possível atualizar os jogos femininos da CBV.'}))
  }

  return true
}
