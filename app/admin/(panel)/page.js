import Link from 'next/link';
import { sql, ensureSchema, getSetting } from '@/lib/db';
import DecoToggle from '@/components/admin/DecoToggle';
import { euros } from '@/lib/format';
import DiscordSync from '@/components/admin/DiscordSync';
import AdminIcon from '@/components/admin/AdminIcon';

export default async function Dashboard() {
  await ensureSchema();
  const [k] = await sql`SELECT
    (SELECT coalesce(sum(amount_cents),0) FROM store_b9r_orders WHERE status='payee' AND created_at >= date_trunc('month', now()))::int AS mois,
    (SELECT count(*) FROM store_b9r_orders WHERE status='payee')::int AS commandes,
    (SELECT count(DISTINCT lower(email)) FROM store_b9r_orders WHERE status='payee')::int AS clients,
    (SELECT count(*) FROM store_b9r_products WHERE visible)::int AS scripts`;
  const recent = await sql`SELECT o.*, (SELECT string_agg(name, ', ') FROM store_b9r_order_items WHERE order_id=o.id) AS produits FROM store_b9r_orders o ORDER BY created_at DESC LIMIT 8`;
  const checks = [
    ['Base de données', true],
    ['Stripe · Paiements', !!process.env.STRIPE_SECRET_KEY],
    ['Stripe · Webhook', !!process.env.STRIPE_WEBHOOK_SECRET],
    ['Stockage des fichiers', !!process.env.BLOB_READ_WRITE_TOKEN],
    ['Adresse du site', !!process.env.SITE_URL],
    ['Discord · Catalogue', !!process.env.DISCORD_WEBHOOK_CATALOGUE],
    ['Discord · Ventes', !!process.env.DISCORD_WEBHOOK_VENTES],
  ];
  const metrics = [
    ['Chiffre d’affaires du mois', euros(k.mois), 'wallet'],
    ['Commandes payées', k.commandes, 'receipt'],
    ['Clients', k.clients, 'user'],
    ['Scripts en ligne', k.scripts, 'box'],
  ];
  return <>
    <div className="admin-head"><div><h1>Tableau de bord</h1><p>Vue d’ensemble de ta boutique.</p></div>
      <Link href="/admin/articles/nouveau" className="btn btn-primary"><AdminIcon name="plus"/> Nouveau script</Link>
    </div>
    <div className="admin-kpis">{metrics.map(([label,value,icon])=><div key={label} className="admin-kpi card"><div className="admin-kpi-label"><span>{label}</span><AdminIcon name={icon}/></div><strong>{value}</strong></div>)}</div>
    <div className="admin-dashboard-grid">
      <section className="card admin-section">
        <div className="admin-section-head"><h2>Dernières commandes</h2><Link href="/admin/commandes" className="admin-text-link">Voir tout <AdminIcon name="arrow" size={14}/></Link></div>
        {recent.length ? <div className="table-box"><table className="t"><thead><tr><th>Date</th><th>Client</th><th>Scripts</th><th>Montant</th></tr></thead><tbody>{recent.map(o=><tr key={o.id}><td>{new Date(o.created_at).toLocaleDateString('fr-FR')}</td><td>{o.email||'—'}</td><td>{o.produits||'—'}</td><td>{euros(o.amount_cents)} {o.status !== 'payee' && <span className="admin-status off">Remb.</span>}</td></tr>)}</tbody></table></div>
          : <div className="admin-empty"><AdminIcon name="receipt" size={30}/><strong>Aucune commande pour le moment</strong><p>Les nouvelles ventes s’afficheront ici.</p><Link href="/admin/commandes" className="btn btn-ghost btn-sm">Voir les commandes</Link></div>}
      </section>
      <section className="card admin-section">
        <div className="admin-section-head"><h2>Configuration</h2></div>
        <div className="admin-checks">{checks.map(([label,ok])=><div key={label}><span>{label}</span><span className={'admin-status'+(ok?' ok':' off')}><i/>{ok?'Configuré':'À régler'}</span></div>)}</div>
        <DecoToggle initial={await getSetting('deco_stickers', true)}/>
        {process.env.DISCORD_WEBHOOK_CATALOGUE ? <DiscordSync/> : null}
      </section>
    </div>
    <section className="admin-quick card"><div className="admin-quick-icon"><AdminIcon name="box" size={23}/></div><div><h2>Gérer le catalogue</h2><p>Modifier les prix, les miniatures et la visibilité des scripts.</p></div><Link href="/admin/articles" className="btn btn-ghost">Ouvrir les scripts <AdminIcon name="arrow" size={15}/></Link></section>
  </>;
}
