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
    HomeTeam_ID: 2253022,
    GuestTeam_ID: 2253023,
    report: 'https://cbv.com.br/relatorio.pdf',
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
  assert.equal(matches[1].statsUrl, 'https://widgets.volleystation.com/team-stats/123?home_color=1297B2&away_color=171D55&home_image=https%3A%2F%2Fassets.volleystation.com%2Fwebsite%2Fteams%2F2253022%2Fbadge.png&away_image=https%3A%2F%2Fassets.volleystation.com%2Fwebsite%2Fteams%2F2253023%2Fbadge.png')
  assert.equal(matches[1].report, 'https://cbv.com.br/relatorio.pdf')
})

test('identifies live and postponed fixtures', () => {
  const [live, postponed] = parseOfficialMatches(makePage([
    makeMatch({isLive:true, WonSetHome: 1, Set1Home: 25, Set1Guest: 20}),
    makeMatch({ChampionshipMatch_ID: 125, postponed: true}),
  ]))

  assert.equal(live.status, 'live')
  assert.equal(postponed.status, 'postponed')
})

test('marks games finished only when the official feed says so or a team wins three sets', () => {
  const [finished,live] = parseOfficialMatches(makePage([
    makeMatch({ChampionshipMatch_ID:126, isFinished:true, WonSetHome:2, WonSetGuest:3}),
    makeMatch({ChampionshipMatch_ID:127, WonSetHome:1, Set1Home:25, Set1Guest:20}),
  ]))

  assert.equal(finished.status, 'finished')
  assert.equal(live.status, 'live')
})

test('reports malformed or empty CBV responses', () => {
  assert.throws(() => parseOfficialMatches('<html>indisponível</html>'), /não retornou os dados/)
  assert.throws(() => parseOfficialMatches(makePage([])), /não retornou partidas/)
})
