import {useEffect, useState} from 'react'
import Footer from './Footer'
import Navbar from './Navbar'
import {getLastWomensMatchesSync, getWomensMatches, saveWomensMatches} from '../database'
import {womensTeamFallback} from '../womensData'

const sourceUrl = 'https://cbv.com.br/volei-de-quadra/superliga-a-feminina/clubes/2253037/sesi-volei-bauru'
const ticketUrl = 'https://www.sesisp.org.br/eventos?data=0&dataInicio=&dataFim=&codigoUnidade=c89b7bed-4b68-45b8-8196-edffdb0da36a&search='
const syncFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', timeZone:'America/Sao_Paulo'})
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'short', timeZone:'America/Sao_Paulo'})
const timeFormatter = new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit', timeZone:'America/Sao_Paulo'})
const matchesRefreshInterval = 24 * 60 * 60 * 1000
const upcomingMatchLimit = 3

function isValidTeam(team) {
  return team && Array.isArray(team.players)
    && team.players.length > 0
    && team.players.every(player => player.n && player.name && player.pos)
}

function isValidMatches(matches) {
  return Array.isArray(matches)
    && matches.length > 0
    && matches.every(match => match.id && match.date && match.home && match.away)
}

export default function WomensTeam() {
  const [team, setTeam] = useState(womensTeamFallback)
  const [rosterOpen, setRosterOpen] = useState(false)
  const [sync, setSync] = useState({status:'loading', updatedAt:null})
  const [matches, setMatches] = useState(getWomensMatches)
  const [matchesSync, setMatchesSync] = useState({status:'loading', updatedAt:getLastWomensMatchesSync()})

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/womens-team', {signal:controller.signal})
      .then(response => {
        if (!response.ok) throw new Error(`A atualização do elenco falhou (${response.status}).`)
        return response.json()
      })
      .then(data => {
        if (!isValidTeam(data.team)) throw new Error('A API retornou um elenco feminino inválido.')
        setTeam(data.team)
        setSync({status:'updated', updatedAt:data.updatedAt})
      })
      .catch(error => {
        if (error.name === 'AbortError') return
        console.error('Não foi possível atualizar o elenco feminino da CBV.', error)
        setSync({status:'error', updatedAt:null})
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let timer
    let updating = false

    const scheduleRefresh = delay => {
      window.clearTimeout(timer)
      timer = window.setTimeout(refresh, delay)
    }

    const refresh = async () => {
      if (updating || controller.signal.aborted) return
      updating = true
      setMatchesSync(current => ({...current, status:'loading'}))
      try {
        const response = await fetch('/api/womens-matches', {signal:controller.signal})
        if (!response.ok) throw new Error(`A atualização dos jogos falhou (${response.status}).`)
        const data = await response.json()
        if (!isValidMatches(data.matches)) throw new Error('A API retornou uma tabela de jogos femininos inválida.')
        const updatedAt = Date.parse(data.updatedAt)
        if (!Number.isFinite(updatedAt)) throw new Error('A API retornou uma data de atualização inválida.')
        saveWomensMatches(data.matches, updatedAt)
        setMatches(data.matches)
        setMatchesSync({status:'updated', updatedAt})
        scheduleRefresh(Math.max(0, matchesRefreshInterval - (Date.now() - updatedAt)))
      } catch (error) {
        if (error.name === 'AbortError') return
        console.error('Não foi possível atualizar os jogos femininos da CBV.', error)
        setMatchesSync({status:'error', updatedAt:getLastWomensMatchesSync()})
        scheduleRefresh(60 * 60 * 1000)
      } finally {
        updating = false
      }
    }

    void refresh()

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [])

  const syncMessage = sync.status === 'loading'
    ? 'ATUALIZANDO DADOS DA CBV…'
    : sync.status === 'error'
      ? 'NÃO FOI POSSÍVEL ATUALIZAR · EXIBINDO DADOS DISPONÍVEIS'
      : `DADOS DA CBV · ATUALIZADOS ${syncFormatter.format(new Date(sync.updatedAt))}`
  const matchesSyncMessage = matchesSync.status === 'loading'
    ? 'ATUALIZANDO JOGOS DA CBV…'
    : matchesSync.status === 'error'
      ? `NÃO FOI POSSÍVEL ATUALIZAR · ${matchesSync.updatedAt ? `ÚLTIMA ATUALIZAÇÃO ${syncFormatter.format(new Date(matchesSync.updatedAt))}` : 'EXIBINDO DADOS DISPONÍVEIS'}`
      : `DADOS DA CBV · ATUALIZADOS ${syncFormatter.format(new Date(matchesSync.updatedAt))}`
  const upcomingMatches = matches
    .filter(match => match.status === 'upcoming' && Date.parse(match.date) > Date.now())
    .sort((first, second) => Date.parse(first.date) - Date.parse(second.date))
    .slice(0, upcomingMatchLimit)

  return <>
    <Navbar isFemale />
    <main>
      <section className="relative flex min-h-[78vh] flex-col justify-end overflow-hidden px-5 pb-14 pt-32">
        <div aria-hidden="true" className="absolute -right-10 top-20 h-[45vw] w-[45vw] max-h-[34rem] max-w-[34rem] rounded-full border-[1.5rem] border-graphite after:absolute after:inset-[18%] after:rounded-full after:bg-sesi" />
        <p className="relative mb-5 text-xs font-bold uppercase tracking-[.3em] text-sesi">Superliga Feminina · Temporada {team.season || womensTeamFallback.season}</p>
        <h1 className="relative font-display text-[18vw] uppercase leading-[.82] md:text-[14vw]">
          <span className="block">SESI</span>
          <span className="outline-text block">Feminino</span>
          <span className="block text-sesi">Bauru.</span>
        </h1>
        <a href="#elenco" className="relative mt-8 w-fit border border-white/30 px-5 py-3 text-xs font-bold uppercase tracking-wider hover:border-sesi hover:text-sesi">Conheça o elenco ↓</a>
      </section>

      <section id="classificacao" className="grid gap-8 px-5 py-16 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-sesi">SESI Vôlei Bauru</p>
          <h2 className="mt-3 font-display text-5xl uppercase md:text-7xl">Temporada {team.season || womensTeamFallback.season}</h2>
        </div>
        <a href={sourceUrl} target="_blank" rel="noreferrer" className="text-sm underline decoration-sesi underline-offset-4 hover:text-sesi">Fonte: CBV ↗</a>
        <dl className="grid grid-cols-2 gap-px bg-white/10 md:col-span-2 md:grid-cols-4">
          {[
            ['Classificação', team.summary?.ranking || '—'],
            ['Pontos', team.summary?.points || '—'],
            ['Jogos', team.summary?.matches || '—'],
            ['Vitórias', team.summary?.wins || '—'],
          ].map(([label, value]) => <div key={label} className="bg-graphite p-5 md:p-8">
            <dt className="text-xs uppercase tracking-wider text-bone/60">{label}</dt>
            <dd className="mt-2 font-display text-5xl text-sesi md:text-6xl">{value}</dd>
          </div>)}
        </dl>
        <p role="status" aria-live="polite" className={`text-xs uppercase tracking-wide md:col-span-2 ${sync.status === 'error' ? 'text-amber-300' : 'text-bone/50'}`}>{syncMessage}</p>
      </section>

      <section id="jogos" className="bg-graphite px-5 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-sesi">Superliga Feminina · CBV</p>
            <h2 className="font-display text-6xl uppercase leading-none md:text-8xl">Próximos <span className="outline-text">jogos</span></h2>
          </div>
          <div className="max-w-xs text-right text-xs uppercase tracking-wide text-bone/60">
            <p>Temporada {team.season || womensTeamFallback.season}</p>
            <p role="status" aria-live="polite" className={`mt-2 ${matchesSync.status === 'error' ? 'text-amber-300' : 'text-sesi'}`}>{matchesSyncMessage}</p>
          </div>
        </div>
        {upcomingMatches.length > 0 ? <ul className="border-t border-white/20">
          {upcomingMatches.map(match => <li key={match.id} className="border-b border-white/20 py-5 transition-colors hover:bg-ink/40 md:px-3">
            <div className="grid items-center gap-4 md:grid-cols-[9rem_1fr_auto]">
              <div>
                <p className="font-display text-4xl text-sesi">{dateFormatter.format(new Date(match.date))}</p>
                <p className="font-bold">{timeFormatter.format(new Date(match.date))}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-bone/60">
                  PRÓXIMO
                  {' · RODADA '}{match.round ?? '—'}{' · JOGO '}{match.gameNumber ?? '—'}{' · '}{match.venue}
                </p>
                <h3 className="mt-1 font-display text-2xl uppercase md:text-3xl">
                  {match.home} <span className="text-sesi">×</span> {match.away}
                </h3>
              </div>
              {match.isHome
                ? <a href={ticketUrl} target="_blank" rel="noreferrer" className="bg-bone px-4 py-3 text-center text-xs font-bold text-ink hover:bg-sesi hover:text-bone">RESERVAR INGRESSO ↗</a>
                : <a href={match.source} target="_blank" rel="noreferrer" className="w-fit border border-bone/40 px-4 py-3 text-center text-xs font-bold hover:border-sesi hover:text-sesi">VER NA CBV ↗</a>}
            </div>
          </li>)}
        </ul> : <p className="border-t border-white/20 py-6 text-sm text-bone/60">
          {matchesSync.status === 'loading' ? 'Carregando os próximos jogos…' : matchesSync.status === 'error' && matches.length === 0 ? 'Não foi possível carregar os jogos. Consulte a tabela oficial da CBV.' : 'Não há próximos jogos agendados no momento.'}
          {' '}<a href="https://cbv.com.br/volei-de-quadra/superliga-a-feminina#agenda" target="_blank" rel="noreferrer" className="underline decoration-sesi underline-offset-4 hover:text-sesi">Abrir tabela da CBV ↗</a>
        </p>}
      </section>

      <section id="elenco" className="px-5 py-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-sesi">/ Elenco oficial</p>
            <h2 className="font-display text-6xl uppercase leading-none md:text-8xl">Atletas & <span className="text-sesi">destaques</span></h2>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-xs text-sm text-bone/60">Inscrições e estatísticas individuais publicadas pela Confederação Brasileira de Voleibol.</p>
            <button
              type="button"
              aria-expanded={rosterOpen}
              aria-controls="female-roster"
              onClick={() => setRosterOpen(open => !open)}
              className="border border-sesi bg-sesi px-4 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-bone hover:border-bone lg:hidden"
            >{rosterOpen ? 'Ocultar elenco −' : 'Ver elenco +'}</button>
          </div>
        </div>
        <div id="female-roster" className={`${rosterOpen ? 'grid' : 'hidden'} gap-4 sm:grid-cols-2 lg:grid`}>
          {team.players.map(player => <article key={player.n} tabIndex={0} className="group relative h-[26rem] overflow-hidden border border-sesi/30 bg-graphite shadow-[inset_0_-3px_0_#E30613] transition-colors hover:border-sesi focus-visible:border-sesi">
            <span className="absolute -right-3 -top-8 z-0 font-display text-[13rem] leading-none text-sesi/30 transition-colors group-hover:text-sesi/60 group-focus:text-sesi/60">{player.n}</span>
            {player.photo && <img src={player.photo} alt={`Foto de ${player.name}, ${player.pos} do SESI Vôlei Bauru`} loading="lazy" className="absolute inset-0 z-10 h-full w-full bg-graphite object-cover object-top opacity-100 transition duration-500 group-hover:scale-105" />}
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 z-30 border-t border-sesi/50 bg-gradient-to-r from-ink/80 to-transparent p-5">
              <p className="text-sm font-bold uppercase tracking-wide text-sesi">{player.pos}</p>
              <h3 className="font-display text-4xl uppercase">{player.name}</h3>
              <dl className="grid max-h-0 grid-cols-2 gap-2 overflow-hidden text-sm opacity-0 transition-all duration-300 group-hover:mt-4 group-hover:max-h-28 group-hover:opacity-100 group-focus:mt-4 group-focus:max-h-28 group-focus:opacity-100">
                {[['Ataque',player.attack],['Bloqueio',player.block],['Saque',player.serve],['Eff. recepção',player.reception]].map(([label, value]) => <div key={label}><dt className="text-bone/60">{label}</dt><dd className="font-bold">{value}</dd></div>)}
              </dl>
            </div>
          </article>)}
        </div>
      </section>

      <section className="flex flex-col gap-6 bg-graphite px-5 py-16 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-sesi">Paixão que move Bauru</p>
          <h2 className="mt-2 font-display text-5xl uppercase md:text-6xl">Juntas em quadra.</h2>
        </div>
        <a href={sourceUrl} target="_blank" rel="noreferrer" className="w-fit bg-sesi px-5 py-3 text-xs font-bold uppercase hover:bg-bone hover:text-ink">Acompanhe na CBV ↗</a>
      </section>
    </main>
    <Footer />
  </>
}
