import Link from 'next/link';
import { CartProvider } from '@/components/CartProvider';
import Header from '@/components/Header';
import { getSetting } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function BoutiqueLayout({ children }) {
  const discord = process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/m9pXzKJ8Br';
  const festive = await getSetting('deco_stickers', true).catch(() => true);
  return (
    <CartProvider>
      <div className={`store${festive ? ' store-festive' : ''}`}>
        <div className="marquee">
          <div className="wrap announcement">
            <span>{festive ? 'Joyeuses fêtes de la part de B9R & Lennenzo' : 'Scripts FiveM, créés par B9R & Lennenzo'}</span>
            <span className="announcement-sep" aria-hidden="true"/>
            <span>Téléchargement immédiat</span>
            <span className="announcement-sep announcement-extra" aria-hidden="true"/>
            <span className="announcement-extra">Mises à jour incluses</span>
          </div>
        </div>
        <Header festive={festive} />
        <main>{children}</main>
        <footer className="footer">
          <div className="wrap footer-row">
            <div>© {new Date().getFullYear()} B9R &amp; Lennenzo Script</div>
            <div className="footer-links">
              <Link href="/cgv">CGV et remboursements</Link>
              <Link href="/compte">Mes achats</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </div>
        </footer>
        {discord ? (
          <a href={discord} className="help" target="_blank" rel="noreferrer">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
            Besoin d’aide ?
          </a>
        ) : null}
      </div>
    </CartProvider>
  );
}
