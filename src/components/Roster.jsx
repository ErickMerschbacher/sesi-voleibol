import {useState} from 'react'
import {roster} from '../data'
export default function Roster(){
 const [rosterOpen,setRosterOpen] = useState(false)
 return(
<section id="elenco" className="px-5 py-28">
 <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
  <h2 className="font-display text-[clamp(2.8rem,11vw,5rem)] uppercase leading-none md:text-8xl">Elenco & <span className="text-sesi">destaques</span></h2>
  <button
   type="button"
   aria-expanded={rosterOpen}
   aria-controls="male-roster"
   onClick={()=>setRosterOpen(open=>!open)}
   className="border border-sesi bg-sesi px-4 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-bone hover:border-bone lg:hidden"
  >{rosterOpen?'Ocultar elenco −':'Ver elenco +'}</button>
 </div>
 <div id="male-roster" className={`${rosterOpen?'grid':'hidden'} gap-4 sm:grid-cols-2 lg:grid`}>
  {roster.map((p,i)=><article key={p.n} tabIndex={0} className={`group relative h-[22rem] overflow-hidden border border-sesi/30 bg-graphite shadow-[inset_0_-3px_0_#E30613] transition-colors hover:border-sesi focus-visible:border-sesi ${i%2?'sm:mt-8':''}`}>
   <span className="absolute -right-3 -top-8 z-0 font-display text-[13rem] leading-none text-sesi/30 transition-colors group-hover:text-sesi/60 group-focus:text-sesi/60">{p.n}</span>
   <img src={p.photo} alt={`Foto de ${p.name}, ${p.pos} do SESI Bauru`} loading="lazy" className="absolute inset-0 z-10 h-full w-full bg-graphite object-cover object-top opacity-100 transition duration-500 group-hover:scale-105" />
   <div className="absolute inset-0 z-20 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
   <div className="absolute inset-x-0 bottom-0 z-30 border-t border-sesi/50 bg-gradient-to-r from-ink/80 to-transparent p-5"><p className="text-sm font-bold uppercase tracking-wide text-sesi">{p.pos}</p><h3 className="font-display text-4xl uppercase">{p.name}</h3>
    <dl className="grid max-h-0 grid-cols-2 gap-2 overflow-hidden text-sm opacity-0 transition-all duration-300 group-hover:mt-4 group-hover:max-h-24 group-hover:opacity-100 group-focus:mt-4 group-focus:max-h-24 group-focus:opacity-100">
     {[['Ataque',p.attack],['Bloqueio',p.block],['Saque',p.serve],['Recepção',p.reception]].map(([k,v])=><div key={k}><dt className="text-bone/60">{k}</dt><dd className="font-bold">{v}</dd></div>)}
    </dl></div></article>)}
 </div></section>)}
