import assert from 'node:assert/strict'
import test from 'node:test'
import {parseOfficialMatches} from './matches.js'

function makeMatch(overrides = {}) {
  return {
    ChampionshipMatch_ID: 123,
    MatchNumber: '31',
    Round_Number: 6,
    MatchDateTime: '2026-11-27T22:30:00+01:00',
    HomeTeam: 'SESI BAURU',
    GuestTeam: 'VIAPOL VÔLEI SÃO JOSÉ',
    PointsHome: 0,
    PointsGuest: 0,
    WonSetHome: 0,
    WonSetGuest: 0,
    Set1Home: 0,
    Set1Guest: 0,
    Set2Home: 0,
    Set2Guest: 0,
    Set3Home: 0,
    Set3Guest: 0,
    Set4Home: 0,
    Set4Guest: 0,
    Set5Home: 0,
    Set5Guest: 0,
    postponed: false,
    ...overrides,
  }
}

function makePage(matches) {
  const flight = `{"matchesByRound":{"TURNO - RODADA 6":${JSON.stringify(matches)}},"initialIndex":5}`
  return `<script>self.__next_f.push(${JSON.stringify([1, flight])})</script>`
}

test('parses official fixtures and keeps only SESI Bauru matches', () => {
  const upcoming = makeMatch()
  const finished = makeMatch({
    ChampionshipMatch_ID: 124,
    MatchNumber: '14',
    Round_Number: 3,
    MatchDateTime: '2026-11-10T01:00:00+01:00',
    HomeTeam: 'VÔLEI RENATA',
    GuestTeam: 'SESI BAURU',
    PointsHome: 3,
    WonSetHome: 3,
    WonSetGuest: 0,
    Set1Home: 25,
    Set1Guest: 22,
    Set2Home: 25,
    Set2Guest: 21,
    Set3Home: 25,
    Set3Guest: 23,
  })

  const matches = parseOfficialMatches(makePage([
    makeMatch({HomeTeam: 'ITAMBÉ MINAS', GuestTeam: 'SADA CRUZEIRO'}),
    upcoming,
    finished,
  ]))

  assert.equal(matches.length, 2)
  assert.equal(matches[0].id, '124')
  assert.equal(matches[0].status, 'finished')
  assert.deepEqual(matches[0].sets, ['25-22', '25-21', '25-23'])
  assert.equal(matches[1].status, 'upcoming')
  assert.equal(matches[1].venue, 'Arena Paulo Skaf')
  assert.equal(matches[1].city, 'Bauru')
})

test('identifies live and postponed fixtures', () => {
  const [live, postponed] = parseOfficialMatches(makePage([
    makeMatch({WonSetHome: 1, Set1Home: 25, Set1Guest: 20}),
    makeMatch({ChampionshipMatch_ID: 125, postponed: true}),
  ]))

  assert.equal(live.status, 'live')
  assert.equal(postponed.status, 'postponed')
})

test('reports malformed or empty CBV responses', () => {
  assert.throws(() => parseOfficialMatches('<html>indisponível</html>'), /não retornou os dados/)
  assert.throws(() => parseOfficialMatches(makePage([])), /não retornou partidas/)
})
