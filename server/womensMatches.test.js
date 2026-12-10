import assert from 'node:assert/strict'
import test from 'node:test'
import {parseOfficialWomensMatches} from './womensMatches.js'

function makeMatch(overrides = {}) {
  return {
    ChampionshipMatch_ID: 123,
    MatchNumber: '45',
    Round_Number: 8,
    MatchDateTime: '2026-12-04T22:30:00+01:00',
    HomeTeam: 'SESI VOLEI BAURU',
    GuestTeam: 'DENTIL PRAIA CLUBE',
    HomeTeam_ID: 2253037,
    GuestTeam_ID: 2253036,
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
    isLive: false,
    isFinished: false,
    ...overrides,
  }
}

function makePage(matches) {
  const flight = JSON.stringify({matchesByRound:{'TURNO - RODADA 8':matches}})
  return `<script>self.__next_f.push(${JSON.stringify([1, `d:${flight}`])})</script>`
}

test("parses official women's fixtures, scores, and only SESI Bauru matches", () => {
  const finished = makeMatch({
    ChampionshipMatch_ID: 124,
    HomeTeam: 'DENTIL PRAIA CLUBE',
    GuestTeam: 'SESI VOLEI BAURU',
    HomeTeam_ID: 2253036,
    GuestTeam_ID: 2253037,
    MatchDateTime: '2026-11-23T22:30:00+01:00',
    PointsHome: 1,
    PointsGuest: 2,
    WonSetHome: 2,
    WonSetGuest: 3,
    Set1Home: 25,
    Set1Guest: 21,
    Set2Home: 23,
    Set2Guest: 25,
    Set3Home: 22,
    Set3Guest: 25,
    Set4Home: 25,
    Set4Guest: 22,
    Set5Home: 12,
    Set5Guest: 15,
    isFinished: true,
  })
  const unrelated = makeMatch({HomeTeam_ID:2253036, GuestTeam_ID:2253029})
  const [result, upcoming] = parseOfficialWomensMatches(makePage([upcomingMatch(), unrelated, finished]))

  assert.equal(upcoming.status, 'upcoming')
  assert.equal(upcoming.venue, 'Arena Paulo Skaf')
  assert.equal(result.id, '124')
  assert.equal(result.status, 'finished')
  assert.equal(result.homeSets, 2)
  assert.equal(result.awaySets, 3)
  assert.deepEqual(result.sets, ['25-21', '23-25', '22-25', '25-22', '12-15'])
  assert.equal(result.venue, 'Fora de casa')
})

function upcomingMatch() {
  return makeMatch()
}

test("identifies live and postponed women's fixtures", () => {
  const [live, postponed] = parseOfficialWomensMatches(makePage([
    makeMatch({isLive:true}),
    makeMatch({ChampionshipMatch_ID:124, postponed:true}),
  ]))

  assert.equal(live.status, 'live')
  assert.equal(postponed.status, 'postponed')
})

test("reports malformed or empty CBV women's schedules", () => {
  assert.throws(() => parseOfficialWomensMatches('<html>indisponível</html>'), /não retornou os dados/)
  assert.throws(() => parseOfficialWomensMatches(makePage([])), /não retornou partidas/)
})
