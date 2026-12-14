'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { useCart } from './CartProvider';
import { Garland } from './Decor';
import { SoundToggle } from './UISounds';

export default function Header({ festive = true }) {
  const path = usePathname();
  const { items } = useCart();
  const on = (p) => path === p ? 'on' : undefined;
  return (
    <header className="header">
      <div className="wrap header-row">
        <Logo festive={festive} />
        <nav className="pillnav" aria-label="Navigation principale">
          <Link href="/#scripts" className={on('/')}>Scripts</Link>
          <Link href="/?offres=1#scripts" className="nav-promos">Promos</Link>
          <Link href="/#etapes">Comment ça marche</Link>
          <Link href="/compte" className={on('/compte')}>Mes achats</Link>
        </nav>
        {path !== "/" && <form className="header-search" method="get" action="/#scripts" role="search">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>
          <input name="q" type="search" aria-label="Rechercher un script dans la boutique" placeholder="Rechercher…" maxLength={150} />
          <button type="submit" aria-label="Lancer la recherche"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
        </form>}
        <div className="header-actions"><SoundToggle/><Link href="/panier" className="cart-btn" aria-label={`Panier : ${items.length} script(s)`}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 8.5h15l1 12h-17l1-12zM8 9V6a4 4 0 0 1 8 0v3"/></svg>
          <span>Panier</span><span className="cart-count">{items.length}</span>
        </Link></div>
      </div>
      {festive && <Garland />}
    </header>
  );
}
