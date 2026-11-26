import {useEffect, useState} from 'react'
import {getLastMatchesSync, getMatches, saveMatches} from '../database'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'short', timeZone:'America/Sao_Paulo'})
const timeFormatter = new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit', timeZone:'America/Sao_Paulo'})
const syncFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', timeZone:'America/Sao_Paulo'})
const refreshInterval = 24 * 60 * 60 * 1000

function MatchScout({match}) {
 if (match.status !== 'finished' || !match.scout) return null
 return <div className="mt-4 border-t border-white/10 pt-4 text-xs text-bone/70">
  <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 uppercase tracking-wide">
   <span>Sets: {match.sets.join(' · ')}</span>
   <span>Placar: {match.homeSets} x {match.awaySets}</span>
  </div>
  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
   <span>Ataque <b className="text-bone">{match.scout.attackPoints} pts</b></span>
   <span>Bloqueio <b className="text-bone">{match.scout.blockPoints} pts</b></span>
   <span>Aces <b className="text-bone">{match.scout.aces}</b></span>
   <span>Erros saque <b className="text-bone">{match.scout.serviceErrors}</b></span>
   <span>Recepção <b className="text-bone">{match.scout.receptionEfficiency}</b></span>
  </div>
 </div>
}

export default function Schedule(){
 const [matches,setMatches] = useState(getMatches)
 const [lastUpdated,setLastUpdated] = useState(getLastMatchesSync)
 const [syncStatus,setSyncStatus] = useState('loading')

 useEffect(()=>{
  const age = Date.now() - (lastUpdated ?? 0)
  if(lastUpdated && age >= 0 && age < refreshInterval){setSyncStatus('current');return}

  const controller = new AbortController()
  fetch('/api/matches',{signal:controller.signal})
   .then(response=>{
    if(!response.ok) throw new Error(`A atualização dos jogos falhou (${response.status}).`)
    return response.json()
   })
   .then(data=>{
    if(!Array.isArray(data.matches) || data.matches.some(match=>!match.id || !match.date || !match.home || !match.away)){
     throw new Error('A API retornou uma tabela de jogos inválida.')
    }
    const savedMatches = new Map(getMatches().map(match=>[match.id,match]))
    const updatedMatches = data.matches.map(match=>{
     const savedMatch = savedMatches.get(match.id)
     return savedMatch?.scout ? {...match,scout:savedMatch.scout} : match
    })
    const updatedAt = Date.now()
    saveMatches(updatedMatches,updatedAt)
    setMatches(updatedMatches)
    setLastUpdated(updatedAt)
    setSyncStatus('updated')
   })
   .catch(error=>{
    if(error.name === 'AbortError') return
    console.error('Não foi possível atualizar a tabela de jogos.',error)
    setSyncStatus('error')
   })

  return ()=>controller.abort()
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
    {match.status==='upcoming' ? <a href="https://www.sesisp.org.br/eventos?data=0&dataInicio=&dataFim=&codigoUnidade=c89b7bed-4b68-45b8-8196-edffdb0da36a&search=" className="bg-bone px-4 py-2 text-center text-xs font-bold text-ink hover:bg-sesi hover:text-bone">INGRESSOS</a> : match.scout ? <a href={`#scout-${match.id}`} className="border border-bone/40 px-4 py-2 text-center text-xs font-bold hover:border-sesi hover:text-sesi">SCOUT COMPLETO</a> : <a href={match.source} target="_blank" rel="noreferrer" className="border border-bone/40 px-4 py-2 text-center text-xs font-bold hover:border-sesi hover:text-sesi">VER NA CBV</a>}
   </div>
   <MatchScout match={match} />
  </li>)}
 </ul></section>)}
