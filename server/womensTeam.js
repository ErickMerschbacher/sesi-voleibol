const CBV_TEAM_URL = 'https://cbv.com.br/volei-de-quadra/superliga-a-feminina/clubes/2253037/sesi-volei-bauru'
const CACHE_DURATION_MS = 60 * 60 * 1000

let cachedTeam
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
    if (!row) continue
    if (row[2].startsWith('I[')) continue

    try {
      rows.set(row[1], JSON.parse(row[2]))
    } catch (error) {
      throw new Error('A CBV retornou um bloco de dados inválido.', {cause:error})
    }
  }

  if (!rows.size) throw new Error('A CBV não retornou os dados do elenco feminino.')
  return rows
}

function resolveFlightValue(value, rows, ancestors = new Set()) {
  if (typeof value === 'string' && /^\$L[a-zA-Z0-9]+$/.test(value)) {
    const id = value.slice(2)
    if (!rows.has(id) || ancestors.has(id)) return value

    const nextAncestors = new Set(ancestors)
    nextAncestors.add(id)
    return resolveFlightValue(rows.get(id), rows, nextAncestors)
  }

  if (Array.isArray(value)) {
    return value.map(item => resolveFlightValue(item, rows, new Set(ancestors)))
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveFlightValue(item, rows, new Set(ancestors)),
      ]),
    )
  }

  return value
}

function findElements(value, predicate, elements = []) {
  if (!value || typeof value !== 'object') return elements

  if (Array.isArray(value)) {
    if (value[0] === '$' && typeof value[1] === 'string' && predicate(value)) {
      elements.push(value)
    }
    for (const item of value) findElements(item, predicate, elements)
    return elements
  }

  for (const item of Object.values(value)) findElements(item, predicate, elements)
  return elements
}

function getText(value) {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (!value || typeof value !== 'object') return ''

  if (Array.isArray(value)) {
    if (value[0] === '$' && typeof value[1] === 'string') {
      return getText(value[3]?.children)
    }
    return value.map(getText).join('')
  }

  return getText(value.children)
}

function parsePlayer(card) {
  const spans = findElements(
    card,
    element => element[1] === 'span'
      && (typeof element[3]?.children === 'string' || typeof element[3]?.children === 'number'),
  )
  const name = getText(findElements(card, element => element[1] === 'h3')[0]?.[3]?.children)
  const number = spans.find(element => typeof element[3].children === 'number')
  const position = number
    ? spans.find(element => element !== number && typeof element[3].children === 'string')
    : null
  const photo = findElements(card, element => element[3]?.src && element[3]?.alt)[0]?.[3]
  const statsElement = findElements(card, element => element[1] === 'dl')[0]
  const stats = Object.fromEntries(
    findElements(statsElement, element => element[1] === 'div' && typeof element[2] === 'string')
      .map(element => {
        const label = getText(findElements(element, child => child[1] === 'dt')[0]?.[3]?.children)
        const value = getText(findElements(element, child => child[1] === 'dd')[0]?.[3]?.children)
        return [label, value]
      }),
  )

  if (!name || !number || !position) return null

  return {
    n: String(number[3].children).padStart(2, '0'),
    name,
    pos: getText(position[3].children),
    attack: stats.Ataque || '--',
    block: stats.Bloqueio || '--',
    serve: stats.Saque || '--',
    reception: stats['Eff. Recepção'] || '--',
    photo: typeof photo?.src === 'string' && photo.src.startsWith('https://') ? photo.src : '',
  }
}

export function parseOfficialWomensTeam(html) {
  const rows = getFlightRows(html)
  let bestTree
  let players = []
  let pageText = ''

  for (const row of rows.values()) {
    const tree = resolveFlightValue(row, rows)
    const cards = findElements(tree, element => element[1] === 'article')
    const parsedPlayers = cards.map(parsePlayer).filter(Boolean)
    const text = getText(tree)

    if (parsedPlayers.length > players.length || (parsedPlayers.length === players.length && text.length > pageText.length)) {
      bestTree = tree
      players = parsedPlayers
      pageText = text
    }
  }

  if (!bestTree || !players.length) {
    throw new Error('Não foi possível localizar o elenco feminino na página da CBV.')
  }

  const ranking = pageText.match(/CLASSIFICAÇÃO\s*(\d+[ºª]?)/i)?.[1] || null
  const points = pageText.match(/PONTOS\s*(\d+)/i)?.[1] || null
  const matches = pageText.match(/JOGOS\s*(\d+)/i)?.[1] || null
  const wins = pageText.match(/VITÓRIAS\s*(\d+)/i)?.[1] || null
  const season = pageText.match(/TEMPORADA\s*(\d{2}\/\d{2})/i)?.[1] || null

  return {
    team: 'SESI Vôlei Bauru',
    season,
    summary: {ranking, points, matches, wins},
    players,
  }
}

export async function getOfficialWomensTeam() {
  if (cachedTeam && Date.now() - cacheUpdatedAt < CACHE_DURATION_MS) {
    return {team: cachedTeam, updatedAt: new Date(cacheUpdatedAt).toISOString()}
  }

  const response = await fetch(CBV_TEAM_URL, {signal: AbortSignal.timeout(15_000)})
  if (!response.ok) throw new Error(`A CBV respondeu com status ${response.status}.`)

  const team = parseOfficialWomensTeam(await response.text())
  cachedTeam = team
  cacheUpdatedAt = Date.now()
  return {team, updatedAt: new Date(cacheUpdatedAt).toISOString()}
}

export async function handleWomensTeamRequest(request, response) {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname
  if (pathname !== '/api/womens-team') return false

  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Content-Type', 'application/json; charset=utf-8')

  if (request.method !== 'GET') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET')
    response.end(JSON.stringify({error: 'Método não permitido.'}))
    return true
  }

  try {
    response.end(JSON.stringify(await getOfficialWomensTeam()))
  } catch (error) {
    console.error('Não foi possível atualizar o elenco feminino da CBV.', error)
    response.statusCode = 502
    response.end(JSON.stringify({error: 'Não foi possível atualizar o elenco feminino da CBV.'}))
  }

  return true
}
