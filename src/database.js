const STORAGE_KEY = 'sesi-voleibol:matches:v2'

export const seedMatches = [
  {
    id: '2584876',
    round: 3,
    date: '2026-11-10T18:30:00-03:00',
    venue: 'Ginásio do Taquaral',
    city: 'Campinas',
    home: 'Vôlei Renata',
    away: 'SESI Bauru',
    homeSets: 3,
    awaySets: 0,
    status: 'finished',
    source: 'https://cbv.com.br/jogo/2584876',
    sets: ['26-24', '25-21', '25-22'],
    scout: {
      attackPoints: 35,
      blockPoints: 4,
      aces: 2,
      serviceErrors: 21,
      receptionEfficiency: '51% positiva / 26% perfeita',
      players: [
        {number:'01', name:'Neufeld', position:'Oposto', points:10, attack:6, blocks:1, aces:0, reception:'100% / 0%'},
        {number:'02', name:'Bender', position:'Levantador', points:2, attack:2, blocks:0, aces:0, reception:'—'},
        {number:'03', name:'Morales', position:'Ponteiro', points:0, attack:0, blocks:0, aces:0, reception:'—'},
        {number:'04', name:'Victor', position:'Central', points:0, attack:0, blocks:0, aces:0, reception:'—'},
        {number:'06', name:'Amorim', position:'Ponteiro', points:9, attack:7, blocks:1, aces:0, reception:'36% / 28%'},
        {number:'07', name:'Thiery', position:'Central', points:2, attack:6, blocks:0, aces:0, reception:'0% / 0%'},
        {number:'09', name:'Willian', position:'Central', points:0, attack:0, blocks:0, aces:0, reception:'—'},
        {number:'10', name:'Wagner', position:'Oposto', points:1, attack:1, blocks:0, aces:0, reception:'—'},
        {number:'11', name:'Pedro', position:'Ponteiro', points:0, attack:0, blocks:0, aces:0, reception:'—'},
        {number:'12', name:'Guiga', position:'Ponteiro', points:0, attack:0, blocks:0, aces:0, reception:'67% / 67%'},
        {number:'13', name:'Barreto', position:'Central', points:9, attack:5, blocks:2, aces:1, reception:'100% / 100%'},
        {number:'14', name:'Vaccari', position:'Ponteiro', points:6, attack:8, blocks:0, aces:1, reception:'57% / 21%'},
        {number:'15', name:'Pureza', position:'Líbero', points:0, attack:0, blocks:0, aces:0, reception:'47% / 18%'},
        {number:'16', name:'Henzo', position:'Líbero', points:0, attack:0, blocks:0, aces:0, reception:'—'},
        {number:'17', name:'Scalcon', position:'Levantador', points:0, attack:0, blocks:0, aces:0, reception:'—'},
        {number:'22', name:'Canhoto', position:'Levantador', points:0, attack:0, blocks:0, aces:0, reception:'—'},
      ],
    },
  },
  {
    id: 'jogo-20',
    gameNumber: 20,
    round: 4,
    date: '2026-11-14T18:30:00-03:00',
    venue: 'Ginásio Tancredo Neves (Caldeirão)',
    city: 'Montes Claros',
    home: 'Montes Claros Vôlei',
    away: 'SESI Bauru',
    status: 'upcoming',
  },
  {
    id: 'jogo-30',
    gameNumber: 30,
    round: 5,
    date: '2026-11-23T18:30:00-03:00',
    venue: 'Arena Paulo Skaf',
    city: 'Bauru',
    home: 'SESI Bauru',
    away: 'Norde Vôlei',
    status: 'upcoming',
  },
  {
    id: 'jogo-31',
    gameNumber: 31,
    round: 6,
    date: '2026-11-27T18:30:00-03:00',
    venue: 'Arena Paulo Skaf',
    city: 'Bauru',
    home: 'SESI Bauru',
    away: 'Viapol Vôlei São José',
    status: 'upcoming',
  },
  {
    id: 'jogo-38',
    gameNumber: 38,
    round: 7,
    date: '2026-12-01T21:00:00-03:00',
    venue: 'Riachão',
    city: 'Contagem',
    home: 'SADA Cruzeiro Vôlei',
    away: 'SESI Bauru',
    status: 'upcoming',
  },
]

export function getMatches() {
  if (typeof window === 'undefined') return seedMatches

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedMatches))
      return seedMatches
    }

    const matches = JSON.parse(stored)
    return Array.isArray(matches) ? matches : seedMatches
  } catch (error) {
    console.error('Não foi possível ler o banco local de partidas.', error)
    return seedMatches
  }
}

export function saveMatches(matches) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(matches))
  } catch (error) {
    console.error('Não foi possível salvar o banco local de partidas.', error)
  }
}
