import {links} from '../data'
export default function Navbar({isFemale=false}){const navLinks=isFemale?[['Jogos','#jogos'],['Elenco','#elenco'],['Classificação','#classificacao'],['Equipe Masculina','/']]:[...links,['Equipe Feminina','/feminino']];return(
<header className="fixed inset-x-3 top-3 z-50 flex items-center justify-between bg-ink/80 px-4 py-3 backdrop-blur border border-white/10">
 <a href="/" className="font-display text-2xl leading-none"><span className="bg-sesi px-1.5 mr-1">SESI</span>VÔLEI</a>
 <nav className="hidden lg:flex gap-6 text-sm">{navLinks.map(([l,h])=><a key={h} href={h} className="hover:text-sesi">{l}</a>)}</nav>
 <div className="flex items-center gap-3">
  <a href={isFemale?'/':'/feminino'} className="text-[10px] font-bold uppercase text-sesi hover:text-bone sm:text-xs lg:hidden">{isFemale?'MASCULINO':'FEMININO'}</a>
  <a href={isFemale?'#elenco':'#jogos'} className="bg-sesi px-3 py-2 text-[10px] font-bold hover:bg-bone hover:text-ink transition-colors sm:px-4 sm:text-xs">{isFemale?'CONHEÇA O ELENCO':'INGRESSOS'}</a>
 </div>
</header>)}
