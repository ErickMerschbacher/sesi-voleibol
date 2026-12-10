import {useEffect, useState} from 'react'
import {getMatches} from '../database'

export default function Hero(){return(
<section className="relative flex min-h-screen flex-col justify-end overflow-hidden px-5 pb-40 pt-32 sm:pb-14">
 <svg className="absolute right-0 top-[6%] w-[75vw] max-w-[860px] lg:-right-[8%]" viewBox="0 0 400 400" fill="none" aria-hidden="true">
  <g stroke="#1A1A1A" strokeWidth="2">{[...Array(9)].map((_,i)=><line key={i} x1={i*50} y1="230" x2={i*50} y2="400"/>)}{[...Array(4)].map((_,i)=><line key={'h'+i} x1="0" y1={230+i*56} x2="400" y2={230+i*56}/>)}</g>
  <g className="ball"><circle cx="200" cy="120" r="70" fill="#E30613"/>
  <path d="M130 120c40-30 100-30 140 0M200 50c-30 40-30 100 0 140M150 70c30 50 30 90 0 100M250 70c-30 50-30 90 0 100" stroke="#0B0B0B" strokeWidth="5"/></g>
 </svg>
 <h1 className="relative font-display uppercase leading-[.9] text-[clamp(3.5rem,15vw,15rem)] md:text-[15vw]">
  <span className="block overflow-hidden"><span className="rise">Força.</span></span>
  <span className="block overflow-hidden"><span className="rise outline-text" style={{animationDelay:'.12s'}}>Tradição.</span></span>
  <span className="block overflow-hidden"><span className="rise text-sesi" style={{animationDelay:'.24s'}}>Voleibol.</span></span>
 </h1>
 <NextMatch />
</section>)}

function NextMatch(){
 const [matches,setMatches] = useState(getMatches)
 const [dismissedMatchId,setDismissedMatchId] = useState(null)

 useEffect(()=>{
  const controller = new AbortController()
  const updateMatches = event => setMatches(event.detail)
  window.addEventListener('sesi-matches-updated',updateMatches)

  fetch('/api/matches',{signal:controller.signal})
   .then(response=>{
    if(!response.ok) throw new Error(`A atualização dos jogos falhou (${response.status}).`)
    return response.json()
   })
   .then(data=>{
    if(!Array.isArray(data.matches) || data.matches.some(match=>!match.id || !match.date || !match.home || !match.away)){
     throw new Error('A API retornou uma tabela de jogos inválida.')
    }
    setMatches(data.matches)
   })
   .catch(error=>{
    if(error.name === 'AbortError') return
    console.error('Não foi possível atualizar o próximo confronto da CBV.',error)
   })

  return ()=>{
   controller.abort()
   window.removeEventListener('sesi-matches-updated',updateMatches)
  }
 },[])

 const liveMatch = matches.find(match=>match.status==='live')
 const nextMatch = matches
  .filter(match=>match.status==='upcoming' && Date.parse(match.date)>Date.now())
  .sort((first,second)=>Date.parse(first.date)-Date.parse(second.date))[0]
 const opponent = nextMatch
  ? [nextMatch.home,nextMatch.away].find(team=>!team.includes('SESI BAURU'))
  : null
 const matchup = opponent ? `SESI BAURU vs. ${opponent}` : 'CONSULTE A TABELA'

 if(liveMatch && dismissedMatchId!==liveMatch.id) return <aside
  role="status"
  aria-live="polite"
  className="fixed bottom-4 right-4 z-40 w-[min(22rem,calc(100vw-2rem))] bg-sesi p-4 pr-12 text-ink shadow-2xl"
 >
  <button
   type="button"
   aria-label="Fechar banner do jogo ao vivo"
   onClick={()=>setDismissedMatchId(liveMatch.id)}
   className="absolute right-3 top-2 text-2xl leading-none hover:text-bone"
  >×</button>
  <a href="#jogos" className="block transition-colors hover:text-bone">
   <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
    <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-red-700" />
    AO VIVO · SUPERLIGA
   </span>
   <span className="mt-2 block font-display text-lg uppercase leading-tight">{liveMatch.home} × {liveMatch.away}</span>
   <span className="mt-1 block text-sm font-bold">SETS {liveMatch.homeSets}–{liveMatch.awaySets}</span>
   {liveMatch.sets?.length > 0 && <span className="mt-1 block text-xs">PARCIAIS {liveMatch.sets.join(' · ')}</span>}
  </a>
 </aside>

 return <a href="#jogos" className="fixed bottom-3 right-3 z-40 max-w-[min(13rem,calc(100vw-1.5rem))] bg-sesi p-2 text-[10px] font-bold shadow-2xl transition-colors hover:bg-bone hover:text-ink sm:bottom-4 sm:right-4 sm:max-w-[220px] sm:p-3 sm:text-xs">
  PRÓXIMO CONFRONTO<span className="mt-1 block break-words font-display text-sm leading-tight sm:text-base">{matchup}</span>SUPERLIGA
 </a>
}
