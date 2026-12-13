import Link from 'next/link';
import { sql, ensureSchema, getSetting } from '@/lib/db';
import DecoToggle from '@/components/admin/DecoToggle';
import { euros } from '@/lib/format';
import DiscordSync from '@/components/admin/DiscordSync';

export default async function Dashboard() {
  await ensureSchema();
  const [k] = await sql`SELECT
    (SELECT coalesce(sum(amount_cents),0) FROM store_b9r_orders WHERE status='payee' AND created_at >= date_trunc('month', now()))::int AS mois,
    (SELECT count(*) FROM store_b9r_orders WHERE status='payee')::int AS commandes,
    (SELECT count(DISTINCT lower(email)) FROM store_b9r_orders WHERE status='payee')::int AS clients,
    (SELECT count(*) FROM store_b9r_products WHERE visible)::int AS scripts`;
  const recent = await sql`SELECT o.*, (SELECT string_agg(name, ', ') FROM store_b9r_order_items WHERE order_id=o.id) AS produits
                           FROM store_b9r_orders o ORDER BY created_at DESC LIMIT 8`;
  const checks = [
    ['Base de données', true],
    ['Stripe (clé secrète)', !!process.env.STRIPE_SECRET_KEY],
    ['Stripe (webhook)', !!process.env.STRIPE_WEBHOOK_SECRET],
    ['Stockage des fichiers (Blob)', !!process.env.BLOB_READ_WRITE_TOKEN],
    ['Adresse du site (SITE_URL)', !!process.env.SITE_URL],
    ['Discord : salon catalogue', !!process.env.DISCORD_WEBHOOK_CATALOGUE],
    ['Discord : salon ventes', !!process.env.DISCORD_WEBHOOK_VENTES],
  ];
  return (
    <>
      <div className="admin-head">
        <div><div className="eyebrow">Boutique</div><h1 className="display">Tableau de bord</h1></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <a href="/" target="_blank" className="btn btn-ghost">Voir la boutique ↗</a>
          <Link href="/admin/articles" className="btn btn-primary">Ajouter un script</Link>
        </div>
      </div>
      <div className="kpis">
        <div className="card kpi"><div>Ventes du mois</div><div>{euros(k.mois)}</div></div>
        <div className="card kpi"><div>Commandes</div><div>{k.commandes}</div></div>
        <div className="card kpi"><div>Clients</div><div>{k.clients}</div></div>
        <div className="card kpi"><div>Scripts en ligne</div><div>{k.scripts}</div></div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <section className="card" style={{ flex: '2 1 480px', minWidth: 0, padding: 22 }}>
          <div style={{ fontWeight: 800, fontSize: 17, color: '#fff', marginBottom: 10 }}>Dernières commandes</div>
          {recent.length ? (
            <div className="table-box"><table className="t"><thead><tr><th>Date</th><th>Client</th><th>Scripts</th><th>Montant</th></tr></thead><tbody>
              {recent.map((o) => (
                <tr key={o.id}><td>{new Date(o.created_at).toLocaleDateString('fr-FR')}</td><td>{o.email || '—'}</td><td>{o.produits || '—'}</td><td>{euros(o.amount_cents)}{o.status !== 'payee' ? ' (remb.)' : ''}</td></tr>
              ))}
            </tbody></table></div>
          ) : <div className="empty" style={{ padding: 28 }}>Pas encore de commande.</div>}
        </section>
        <section className="card" style={{ flex: '1 1 280px', minWidth: 0, padding: 22 }}>
          <div style={{ fontWeight: 800, fontSize: 17, color: '#fff', marginBottom: 10 }}>Configuration</div>
          {checks.map(([l, ok]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #1A1435', fontSize: 14 }}>
              <span>{l}</span><span style={{ color: ok ? '#86EFAC' : '#FDA4AF', fontWeight: 800 }}>{ok ? 'OK' : 'À régler'}</span>
            </div>
          ))}
          <DecoToggle initial={await getSetting('deco_stickers', true)} />
          {process.env.DISCORD_WEBHOOK_CATALOGUE ? <DiscordSync /> : null}
        </section>
      </div>
    </>
  );
}
