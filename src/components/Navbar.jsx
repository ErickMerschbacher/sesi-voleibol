import {useState} from 'react'
import {links} from '../data'

export default function Navbar({isFemale=false}) {
 const [menuOpen,setMenuOpen] = useState(false)
 const navLinks = isFemale
  ? [['Jogos','#jogos'],['Elenco','#elenco'],['Classificação','#classificacao'],['Equipe Masculina','/']]
  : [...links,['Equipe Feminina','/feminino']]

 const closeMenu = () => setMenuOpen(false)

 return <header className="fixed inset-x-3 top-3 z-50 border border-white/10 bg-ink/90 px-3 py-2 backdrop-blur sm:px-4 sm:py-3">
  <div className="flex items-center justify-between gap-3">
   <a href="/" className="shrink-0 font-display text-xl leading-none sm:text-2xl">
    <span className="mr-1 bg-sesi px-1.5">SESI</span>VÔLEI
   </a>
   <nav aria-label="Navegação principal" className="hidden items-center gap-6 text-sm lg:flex">
    {navLinks.map(([label,href])=><a key={href} href={href} onClick={closeMenu} className="hover:text-sesi">{label}</a>)}
   </nav>
   <a href={isFemale?'#elenco':'#jogos'} className="hidden bg-sesi px-4 py-2 text-xs font-bold transition-colors hover:bg-bone hover:text-ink lg:block">
    {isFemale?'CONHEÇA O ELENCO':'INGRESSOS'}
   </a>
   <button
    type="button"
    aria-label={menuOpen?'Fechar menu':'Abrir menu'}
    aria-expanded={menuOpen}
    aria-controls="mobile-navigation"
    onClick={()=>setMenuOpen(open=>!open)}
    className="flex size-11 shrink-0 items-center justify-center border border-white/20 hover:border-sesi lg:hidden"
   >
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
     {menuOpen ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 7h16M4 12h16M4 17h16"/>}
    </svg>
   </button>
  </div>
  <nav
   id="mobile-navigation"
   aria-label="Navegação móvel"
   className={`${menuOpen?'grid':'hidden'} mt-3 grid-cols-2 gap-1 border-t border-white/15 pt-3 text-sm lg:hidden`}
  >
   {navLinks.map(([label,href])=><a key={href} href={href} onClick={closeMenu} className="px-3 py-3 hover:bg-graphite hover:text-sesi">{label}</a>)}
   <a href={isFemale?'#elenco':'#jogos'} onClick={closeMenu} className="col-span-2 bg-sesi px-3 py-3 text-center text-xs font-bold text-ink">
    {isFemale?'CONHEÇA O ELENCO':'INGRESSOS'}
   </a>
  </nav>
 </header>
}
