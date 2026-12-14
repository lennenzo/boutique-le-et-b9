import Link from 'next/link';
import { CartProvider } from '@/components/CartProvider';
import Header from '@/components/Header';
import Logo from '@/components/Logo';
import { Snow } from '@/components/Decor';
import AmbientBackground from '@/components/AmbientBackground';
import { getSetting } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function BoutiqueLayout({ children }) {
  const discord = process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/m9pXzKJ8Br';
  const festive = await getSetting('deco_stickers', true).catch(() => true);
  return (
    <CartProvider>
      <div className={`store${festive ? ' store-festive' : ''}`}>
        {festive && <Snow count={37} />}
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
        <main>
          <AmbientBackground festive={festive} />
          {festive && <div className="christmas-edge-decor" aria-hidden="true"><img src="/images/noel-corner-left.webp" alt="" /><img src="/images/noel-corner-right.webp" alt="" /></div>}
          {children}
        </main>
        <footer className="footer">
          {festive && <div className="footer-holiday-trim" aria-hidden="true" />}
          <div className="wrap footer-content">
            <div className="footer-brand">
              <Logo festive={festive} />
              <p>Des scripts pour ton serveur FiveM, faits et testés par B9R &amp; Lennenzo.</p>
            </div>
            <div className="footer-column">
              <strong>Boutique</strong>
              <Link href="/#scripts">Nos scripts</Link>
              <Link href="/?offres=1#scripts">Promotions</Link>
              <Link href="/#etapes">Comment ça marche</Link>
              <Link href="/compte">Mes achats</Link>
            </div>
            <div className="footer-column">
              <strong>Informations</strong>
              <Link href="/cgv">CGV et remboursements</Link>
              <a href={discord} target="_blank" rel="noreferrer">Support Discord</a>
              <Link href="/admin">Admin</Link>
            </div>
          </div>
          <div className="wrap footer-bottom">
            <span>© {new Date().getFullYear()} B9R &amp; Lennenzo Script</span>
            <span>Paiement sécurisé par Stripe</span>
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
