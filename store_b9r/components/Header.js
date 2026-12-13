'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { useCart } from './CartProvider';
import { Icicles, Garland } from './Decor';

export default function Header() {
  const path = usePathname();
  const { items } = useCart();
  const on = (p) => (path === p ? 'on' : undefined);
  return (
    <header className="header">
      <div className="wrap header-row">
        <Logo />
        <nav className="pillnav" aria-label="Navigation principale">
          <Link href="/" className={on('/')}>Accueil</Link>
          <Link href="/#scripts">Scripts</Link>
          <Link href="/#etapes">Comment ça marche</Link>
          <Link href="/compte" className={on('/compte')}>
            <span className="dot" aria-hidden="true" />
            Mes achats
          </Link>
        </nav>
        <Link href="/panier" className="cart-btn">
          Panier <span className="cart-count">{items.length}</span>
        </Link>
      </div>
      <Icicles />
      <Garland />
    </header>
  );
}
