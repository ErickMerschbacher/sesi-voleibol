import {useState} from 'react'
import {getMatches} from '../database'

export default function Scout() {
 const [match] = useState(() => getMatches().find(item => item.status === 'finished' && item.scout?.players))
 if (!match?.scout?.players) return null

 return <section id={`scout-${match.id}`} className="bg-graphite px-5 py-28">
  <div className="mx-auto max-w-7xl">
   <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
    <div>
     <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-sesi">Scout SESI Bauru</p>
     <h2 className="font-display text-6xl uppercase leading-none md:text-8xl">Jogo a jogo</h2>
    </div>
    <a href="#jogos" className="text-xs font-bold uppercase tracking-wide text-bone/70 hover:text-sesi">Voltar aos jogos ↑</a>
   </div>
   <div className="mb-8 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
    <div><p className="text-xs uppercase text-bone/60">Casa</p><p className="font-display text-3xl uppercase">{match.home}</p></div>
    <div className="text-center"><p className="text-xs uppercase text-sesi">Final</p><p className="font-display text-6xl">{match.homeSets} <span className="text-bone/40">×</span> {match.awaySets}</p></div>
    <div className="md:text-right"><p className="text-xs uppercase text-bone/60">Visitante</p><p className="font-display text-3xl uppercase">{match.away}</p></div>
   </div>
   <p className="mb-8 text-sm text-bone/60">{match.venue} · {match.city} · {new Intl.DateTimeFormat('pt-BR', {dateStyle:'long'}).format(new Date(match.date))}</p>
   <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
    {[
     ['Ataque', `${match.scout.attackPoints} pts`],
     ['Bloqueio', `${match.scout.blockPoints} pts`],
     ['Aces', match.scout.aces],
     ['Erros de saque', match.scout.serviceErrors],
     ['Recepção', match.scout.receptionEfficiency],
    ].map(([label, value]) => <div key={label} className="border border-white/10 bg-ink p-4"><p className="text-xs uppercase text-bone/60">{label}</p><p className="mt-2 font-display text-2xl text-sesi">{value}</p></div>)}
   </div>
   <div className="overflow-x-auto border-y border-white/15">
    <table className="w-full min-w-[700px] text-left text-sm">
     <caption className="sr-only">Scout individual dos atletas do SESI Bauru</caption>
     <thead className="border-b border-white/15 text-xs uppercase text-bone/60"><tr>
      {['Atleta','Posição','Pontos','Ataque','Bloqueio','Aces','Recepção positiva / perfeita'].map(label => <th key={label} className="px-3 py-4 font-normal">{label}</th>)}
     </tr></thead>
     <tbody>{match.scout.players.map(player => <tr key={player.number} className="border-b border-white/10 last:border-0 hover:bg-ink">
      <td className="px-3 py-4"><span className="mr-3 font-display text-xl text-sesi">{player.number}</span><span className="font-bold uppercase">{player.name}</span></td>
      <td className="px-3 py-4 text-bone/70">{player.position}</td><td className="px-3 py-4 font-bold">{player.points}</td><td className="px-3 py-4">{player.attack}</td><td className="px-3 py-4">{player.blocks}</td><td className="px-3 py-4">{player.aces}</td><td className="px-3 py-4 text-bone/70">{player.reception}</td>
     </tr>)}</tbody>
    </table>
   </div>
   <p className="mt-5 text-xs text-bone/50">Dados oficiais da CBV, apresentados em uma interface própria do SESI Bauru. <a className="underline hover:text-sesi" href={match.source} target="_blank" rel="noreferrer">Ver referência oficial</a></p>
  </div>
 </section>
}
