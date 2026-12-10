import {useEffect, useState} from 'react'
import {getMatches} from '../database'

export default function Scout() {
 const [matches,setMatches] = useState(() => getMatches().filter(item => item.status === 'finished'))
 const latestMatch = matches
  .slice()
  .sort((first,second)=>Date.parse(second.date)-Date.parse(first.date))[0]

 useEffect(()=>{
  const updateMatches = event => {
   setMatches(event.detail.filter(match => match.status === 'finished'))
  }
  window.addEventListener('sesi-matches-updated',updateMatches)
  return ()=>window.removeEventListener('sesi-matches-updated',updateMatches)
 },[])

 if (!latestMatch) return null

 return <section id="scout" className="bg-graphite px-5 py-28">
  <div className="mx-auto max-w-7xl">
   <div className="mb-12">
    <div>
     <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-sesi">Estatísticas oficiais · CBV</p>
     <h2 className="font-display text-5xl uppercase leading-[.95] sm:text-6xl md:text-8xl">Scout mais recente</h2>
    </div>
   </div>
   <div>
    <article id={`scout-${latestMatch.id}`} className="scroll-mt-24 border-t border-white/15 pt-8">
     <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
       <p className="text-xs uppercase tracking-wide text-bone/60">RODADA {latestMatch.round ?? '—'} · JOGO {latestMatch.gameNumber ?? '—'} · {new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'America/Sao_Paulo'}).format(new Date(latestMatch.date))}</p>
       <h3 className="mt-2 break-words font-display text-3xl uppercase sm:text-4xl md:text-5xl">{latestMatch.home} <span className="text-sesi">×</span> {latestMatch.away}</h3>
      </div>
      <p className="font-display text-4xl text-sesi">{latestMatch.homeSets} <span className="text-bone/40">×</span> {latestMatch.awaySets}</p>
     </div>
     {latestMatch.sets?.length > 0 && <p className="mb-5 text-sm text-bone/60">Parciais: {latestMatch.sets.join(' · ')}</p>}
     {latestMatch.statsUrl && <iframe
      src={latestMatch.statsUrl}
      title={`Estatísticas oficiais de ${latestMatch.home} x ${latestMatch.away}`}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      height="900"
      className="h-[min(900px,110vh)] min-h-[32rem] w-full border-0 bg-white sm:h-[900px]"
     />}
     <div className="mt-4 flex flex-wrap gap-5 text-xs font-bold uppercase">
      <a className="underline decoration-sesi underline-offset-4 hover:text-sesi" href={latestMatch.source} target="_blank" rel="noreferrer">Página oficial CBV ↗</a>
      {latestMatch.report && <a className="underline decoration-sesi underline-offset-4 hover:text-sesi" href={latestMatch.report} target="_blank" rel="noreferrer">Relatório da partida ↗</a>}
     </div>
    </article>
   </div>
  </div>
 </section>
}
