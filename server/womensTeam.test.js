import assert from 'node:assert/strict'
import test from 'node:test'
import {parseOfficialWomensTeam} from './womensTeam.js'

function element(type, props = {}, key = null) {
  return ['$', type, key, props]
}

function athleteCard() {
  const stat = (label, value) => element('div', {
    children: [
      element('dt', {children: label}),
      element('dd', {children: [value, element('span', {children: ' pts'})]}),
    ],
  }, label)

  return element('article', {
    children: [
      element('span', {children: 1}),
      element('span', {children: 'Central'}),
      element('h3', {children: 'MILKA'}),
      element('dl', {children: [
        stat('Ataque', 43),
        stat('Bloqueio', 15),
        stat('Saque', 4),
        element('div', {
          children: [
            element('dt', {children: 'Eff. Recepção'}),
            element('dd', {children: [35.71, element('span', {children: ' %'})]}),
          ],
        }, 'Eff. Recepção'),
      ]}),
      element('img', {src: 'https://example.com/milka.png', alt: 'MILKA'}),
    ],
  }, '1563798')
}

function makePage(tree) {
  const flight = `d:${JSON.stringify(tree)}`
  return `<script>self.__next_f.push(${JSON.stringify([1, flight])})</script>`
}

test('parses the official team summary, roster, stats, and photo', () => {
  const tree = element('main', {
    children: [
      'Classificação', '3º', 'Pontos', '19', 'Jogos', '8', 'Vitórias', '7',
      'Temporada 26/27', athleteCard(),
    ],
  })

  const result = parseOfficialWomensTeam(makePage(tree))

  assert.equal(result.team, 'SESI Vôlei Bauru')
  assert.equal(result.season, '26/27')
  assert.deepEqual(result.summary, {ranking: '3º', points: '19', matches: '8', wins: '7'})
  assert.deepEqual(result.players[0], {
    n: '01',
    name: 'MILKA',
    pos: 'Central',
    attack: '43 pts',
    block: '15 pts',
    serve: '4 pts',
    reception: '35.71 %',
    photo: 'https://example.com/milka.png',
  })
})

test('reports CBV responses without a team roster', () => {
  assert.throws(() => parseOfficialWomensTeam('<html>indisponível</html>'), /não retornou os dados/)
})
