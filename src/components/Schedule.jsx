import {useEffect, useState} from 'react'
import {getLastMatchesSync, getMatches, saveMatches} from '../database'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'short', timeZone:'America/Sao_Paulo'})
const timeFormatter = new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit', timeZone:'America/Sao_Paulo'})
const syncFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', timeZone:'America/Sao_Paulo'})
const refreshInterval = 24 * 60 * 60 * 1000
const liveRefreshInterval = 15 * 1000
const preMatchRefreshInterval = 60 * 1000
const preMatchWindow = 2 * 60 * 60 * 1000
const matchDetectionWindow = 4 * 60 * 60 * 1000

function getRefreshDelay(matches) {
 if(matches.some(match=>match.status==='live')) return liveRefreshInterval

 const nextMatch = matches
  .filter(match=>match.status==='upcoming')
  .map(match=>Date.parse(match.date))
  .filter(date=>Number.isFinite(date))
  .sort((first,second)=>first-second)[0]

 if(!nextMatch) return refreshInterval

 const timeUntilMatch = nextMatch-Date.now()
 if(timeUntilMatch <= preMatchWindow && timeUntilMatch >= -matchDetectionWindow) return preMatchRefreshInterval
 if(timeUntilMatch > preMatchWindow) return Math.min(refreshInterval,timeUntilMatch-preMatchWindow)
 return refreshInterval
}

export default function Schedule(){
 const [matches,setMatches] = useState(getMatches)
 const [lastUpdated,setLastUpdated] = useState(getLastMatchesSync)
 const [syncStatus,setSyncStatus] = useState('loading')
 const latestFinishedMatch = matches
  .filter(match=>match.status==='finished')
  .sort((first,second)=>Date.parse(second.date)-Date.parse(first.date))[0]

 useEffect(()=>{
  const controller = new AbortController()
  let timer
  let updating = false

   const scheduleRefresh = delay => {
   window.clearTimeout(timer)
   timer = window.setTimeout(refresh,delay)
  }

  const refresh = async () => {
   if(updating || controller.signal.aborted) return
   updating = true
   setSyncStatus('loading')
   try {
    const response = await fetch('/api/matches',{signal:controller.signal})
    if(!response.ok) throw new Error(`A atualização dos jogos falhou (${response.status}).`)
    const data = await response.json()
    if(!Array.isArray(data.matches) || data.matches.some(match=>!match.id || !match.date || !match.home || !match.away)){
     throw new Error('A API retornou uma tabela de jogos inválida.')
    }
    const updatedMatches = data.matches
    const updatedAt = Date.now()
    saveMatches(updatedMatches,updatedAt)
    setMatches(updatedMatches)
    window.dispatchEvent(new CustomEvent('sesi-matches-updated',{detail:updatedMatches}))
    setLastUpdated(updatedAt)
    setSyncStatus('updated')
    scheduleRefresh(getRefreshDelay(updatedMatches))
   } catch(error) {
    if(error.name === 'AbortError') return
    console.error('Não foi possível atualizar a tabela de jogos.',error)
    setSyncStatus('error')
    scheduleRefresh(preMatchRefreshInterval)
   } finally {
    updating = false
   }
  }

  void refresh()

  return ()=>{
   controller.abort()
   window.clearTimeout(timer)
  }
 },[])

 const syncMessage = syncStatus==='loading' ? 'ATUALIZANDO DADOS DA CBV…'
  : syncStatus==='error' ? `NÃO FOI POSSÍVEL ATUALIZAR · ${lastUpdated ? `ÚLTIMA ATUALIZAÇÃO ${syncFormatter.format(new Date(lastUpdated))}` : 'EXIBINDO DADOS DISPONÍVEIS'}`
  : `DADOS DA CBV · ATUALIZADOS ${syncFormatter.format(new Date(lastUpdated))}`

 return(
<section id="jogos" className="px-5 py-28">
 <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
  <h2 className="font-display text-6xl uppercase leading-none md:text-8xl">Jogos</h2>
  <div className="max-w-xs text-right text-xs uppercase tracking-wide text-bone/60">
   <p>Superliga masculina 26/27 · dados oficiais CBV</p>
   <p role="status" aria-live="polite" className="mt-2 text-sesi">{syncMessage}</p>
  </div>
 </div>
 <ul className="border-t border-white/20">
  {matches.map(match=><li key={match.id} className="border-b border-white/20 py-5 transition-colors hover:bg-graphite md:px-3">
   <div className="grid items-center gap-3 md:grid-cols-[9rem_6rem_1fr_12rem_auto]">
    <span className={`font-display text-4xl ${match.status==='finished'?'text-bone':'text-sesi'}`}>{dateFormatter.format(new Date(match.date))}</span>
    <span className="font-bold">{timeFormatter.format(new Date(match.date))}</span>
    <span className="font-display text-2xl uppercase md:text-3xl">{match.home} <span className="text-sesi">×</span> {match.away}{['finished','live'].includes(match.status)&&<span className="ml-3 text-sesi">{match.homeSets}–{match.awaySets}</span>}</span>
    <span className="text-sm text-bone/70">{match.status==='finished'?'ENCERRADO':match.status==='live'?'EM ANDAMENTO':match.status==='postponed'?'ADIADO':'PRÓXIMO'} · RODADA {match.round ?? '—'} · JOGO {match.gameNumber ?? '—'} · {match.venue}{match.city?` · ${match.city}`:''}</span>
    {match.status==='upcoming' ? <a href="https://www.sesisp.org.br/eventos?data=0&dataInicio=&dataFim=&codigoUnidade=c89b7bed-4b68-45b8-8196-edffdb0da36a&search=" className="bg-bone px-4 py-2 text-center text-xs font-bold text-ink hover:bg-sesi hover:text-bone">INGRESSOS</a> : match.id===latestFinishedMatch?.id ? <a href={`#scout-${match.id}`} className="border border-bone/40 px-4 py-2 text-center text-xs font-bold hover:border-sesi hover:text-sesi">SCOUT JOGO</a> : <a href={match.source} target="_blank" rel="noreferrer" className="border border-bone/40 px-4 py-2 text-center text-xs font-bold hover:border-sesi hover:text-sesi">VER NA CBV</a>}
   </div>
  </li>)}
 </ul></section>)}
