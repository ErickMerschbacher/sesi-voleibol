import {roster} from '../data'
export default function Roster(){return(
<section id="elenco" className="px-5 py-28">
 <h2 className="mb-12 font-display text-[clamp(2.8rem,11vw,5rem)] uppercase leading-none md:text-8xl">Elenco & <span className="outline-text">destaques</span></h2>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  {roster.map((p,i)=><article key={p.n} tabIndex={0} className={`group relative h-[22rem] overflow-hidden border border-white/10 bg-graphite ${i%2?'sm:mt-8':''}`}>
   <span className="absolute -right-3 -top-8 z-0 font-display text-[13rem] leading-none text-white/10 transition-colors group-hover:text-sesi group-focus:text-sesi">{p.n}</span>
   <img src={p.photo} alt={`Foto de ${p.name}, ${p.pos} do SESI Bauru`} loading="lazy" className="absolute inset-0 z-10 h-full w-full bg-graphite object-cover object-top opacity-70 grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0 group-focus:scale-105 group-focus:grayscale-0" />
   <div className="absolute inset-0 z-20 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
   <div className="absolute inset-x-0 bottom-0 z-30 p-5"><p className="text-sm text-bone/70">{p.pos}</p><h3 className="font-display text-4xl uppercase">{p.name}</h3>
    <dl className="grid max-h-0 grid-cols-2 gap-2 overflow-hidden text-sm opacity-0 transition-all duration-300 group-hover:mt-4 group-hover:max-h-24 group-hover:opacity-100 group-focus:mt-4 group-focus:max-h-24 group-focus:opacity-100">
     {[['Ataque',p.attack],['Bloqueio',p.block],['Saque',p.serve],['Recepção',p.reception]].map(([k,v])=><div key={k}><dt className="text-bone/60">{k}</dt><dd className="font-bold">{v}</dd></div>)}
    </dl></div></article>)}
 </div></section>)}
