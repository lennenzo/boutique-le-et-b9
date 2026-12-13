import Link from 'next/link';
import { CartProvider } from '@/components/CartProvider';
import Header from '@/components/Header';
import { Snow } from '@/components/Decor';

const MSG = [
  'Paiement sécurisé par carte',
  'Téléchargement immédiat',
  'Mises à jour incluses',
  'Support sur Discord',
  'Joyeuses fêtes de la part de B9R & Lennenzo',
];

export default function BoutiqueLayout({ children }) {
  const discord = process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/m9pXzKJ8Br';
  const track = [...MSG, ...MSG];
  return (
    <CartProvider>
      <div style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div className="glow" aria-hidden="true" style={{ top: 120, left: -200, width: 700, height: 700, background: 'radial-gradient(circle, rgba(124,58,237,0.18), rgba(11,8,24,0) 65%)' }} />
        <div className="glow" aria-hidden="true" style={{ top: 60, right: -160, width: 640, height: 640, background: 'radial-gradient(circle, rgba(192,38,211,0.14), rgba(11,8,24,0) 65%)' }} />
        <Snow />
        <div className="marquee">
          <div className="marquee-track">
            {track.map((m, i) => (
              <span key={i} style={{ display: 'inline-flex', gap: 36 }}>
                <span>{m}</span>
                <span className="sep">✦</span>
              </span>
            ))}
          </div>
        </div>
        <Header />
        <main>{children}</main>
        <footer className="footer">
          <div className="wrap footer-row">
            <div>© {new Date().getFullYear()} B9R &amp; Lennenzo Script</div>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <Link href="/cgv">CGV et remboursements</Link>
              <Link href="/compte">Mes achats</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </div>
        </footer>
        {discord ? (
          <a href={discord} className="help" target="_blank" rel="noreferrer">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
            Besoin d’aide ?
          </a>
        ) : null}
      </div>
    </CartProvider>
  );
}
