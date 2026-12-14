'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AdminIcon from './admin/AdminIcon';

const links = [
  ['/admin', 'Tableau de bord', 'dashboard'],
  ['/admin/articles', 'Scripts', 'box'],
  ['/admin/commandes', 'Commandes', 'receipt'],
  ['/admin/licences', 'Licences', 'check'],
];
export default function AdminNav() {
  const path = usePathname();
  return <nav aria-label="Navigation admin" className="admin-nav">
    <span className="admin-nav-label">Gestion</span>
    {links.map(([href,label,icon]) => {
      const on = href === '/admin' ? path === href : path.startsWith(href);
      return <Link key={href} href={href} className={on ? 'on' : undefined} aria-current={on ? 'page' : undefined}><AdminIcon name={icon}/><span>{label}</span></Link>;
    })}
    <span className="admin-nav-label admin-nav-stripe">Stripe</span>
    <a href="https://dashboard.stripe.com/coupons" target="_blank" rel="noreferrer"><AdminIcon name="tag"/><span>Codes promo</span><AdminIcon name="external" size={13}/></a>
    <a href="https://dashboard.stripe.com/payments" target="_blank" rel="noreferrer"><AdminIcon name="card"/><span>Paiements</span><AdminIcon name="external" size={13}/></a>
  </nav>;
}
