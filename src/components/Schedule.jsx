import {useState} from 'react'
import {getMatches} from '../database'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'short'})
const timeFormatter = new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit'})

function MatchScout({match}) {
 if (match.status !== 'finished') return null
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
 const [matches] = useState(getMatches)
 return(
<section id="jogos" className="px-5 py-28">
 <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
  <h2 className="font-display text-6xl uppercase leading-none md:text-8xl">Jogos</h2>
  <p className="max-w-xs text-right text-xs uppercase tracking-wide text-bone/60">Superliga masculina 26/27 · dados oficiais CBV</p>
 </div>
 <ul className="border-t border-white/20">
  {matches.map(match=><li key={match.id} className="border-b border-white/20 py-5 transition-colors hover:bg-graphite md:px-3">
   <div className="grid items-center gap-3 md:grid-cols-[9rem_6rem_1fr_12rem_auto]">
    <span className={`font-display text-4xl ${match.status==='finished'?'text-bone':'text-sesi'}`}>{dateFormatter.format(new Date(match.date))}</span>
    <span className="font-bold">{timeFormatter.format(new Date(match.date))}</span>
    <span className="font-display text-2xl uppercase md:text-3xl">{match.home} <span className="text-sesi">×</span> {match.away}</span>
    <span className="text-sm text-bone/70">{match.status==='finished'?'ENCERRADO':'PRÓXIMO'} · JOGO {match.gameNumber ?? '—'} · {match.venue} · {match.city}</span>
    {match.status==='upcoming' ? <a href="https://www.sesisp.org.br/eventos?data=0&dataInicio=&dataFim=&codigoUnidade=c89b7bed-4b68-45b8-8196-edffdb0da36a&search=" className="bg-bone px-4 py-2 text-center text-xs font-bold text-ink hover:bg-sesi hover:text-bone">INGRESSOS</a> : <a href={`#scout-${match.id}`} className="border border-bone/40 px-4 py-2 text-center text-xs font-bold hover:border-sesi hover:text-sesi">SCOUT COMPLETO</a>}
   </div>
   <MatchScout match={match} />
  </li>)}
 </ul></section>)}
