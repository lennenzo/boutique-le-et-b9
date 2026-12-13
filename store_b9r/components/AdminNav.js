'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const GROUPS = [
  ['BOUTIQUE', [['/admin', 'Tableau de bord'], ['/admin/articles', 'Articles']]],
  ['VENTES', [['/admin/commandes', 'Commandes']]],
];

export default function AdminNav() {
  const path = usePathname();
  const on = (h) => (h === '/admin' ? path === '/admin' : path.startsWith(h));
  return (
    <nav>
      {GROUPS.map(([g, links]) => (
        <div key={g} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div className="grp">{g}</div>
          {links.map(([h, l]) => (
            <Link key={h} href={h} className={on(h) ? 'on' : undefined}>{l}</Link>
          ))}
        </div>
      ))}
      <div className="grp">RACCOURCIS</div>
      <a href="https://dashboard.stripe.com/coupons" target="_blank" rel="noreferrer">Codes promo (Stripe) ↗</a>
      <a href="https://dashboard.stripe.com/payments" target="_blank" rel="noreferrer">Paiements (Stripe) ↗</a>
    </nav>
  );
}
