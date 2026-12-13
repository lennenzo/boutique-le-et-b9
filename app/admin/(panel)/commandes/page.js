import { sql, ensureSchema } from '@/lib/db';
import { euros } from '@/lib/format';

export default async function Commandes() {
  await ensureSchema();
  const orders = await sql`SELECT o.*,
      (SELECT string_agg(name, ', ') FROM store_b9r_order_items WHERE order_id=o.id) AS produits,
      (SELECT coalesce(sum(downloads),0) FROM store_b9r_order_items WHERE order_id=o.id)::int AS dl
    FROM store_b9r_orders o ORDER BY created_at DESC LIMIT 500`;
  return (
    <>
      <div className="admin-head"><div><div className="eyebrow">Ventes</div><h1 className="display">Commandes</h1></div></div>
      <section className="card" style={{ padding: 22 }}>
        {orders.length ? (
          <div className="table-box"><table className="t"><thead><tr><th>Date</th><th>Client</th><th>Scripts</th><th>Montant</th><th>Téléch.</th><th>Statut</th><th>Lien client</th></tr></thead><tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{new Date(o.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>{o.email || '—'}</td>
                <td>{o.produits || '—'}</td>
                <td>{euros(o.amount_cents)}</td>
                <td>{o.dl}</td>
                <td><span className={o.status === 'payee' ? 'badge' : 'badge badge-off'}>{o.status === 'payee' ? 'Payée' : 'Remboursée'}</span></td>
                <td><a href={`/commande/${o.token}`} target="_blank" style={{ color: '#C4B5FD', fontWeight: 700 }}>Ouvrir ↗</a></td>
              </tr>
            ))}
          </tbody></table></div>
        ) : <div className="empty">Pas encore de commande.</div>}
        <p className="muted" style={{ fontSize: 13, margin: '14px 0 0' }}>Un client a perdu son lien ? Retrouve-le ici avec son e-mail et renvoie-lui « Lien client ». Les remboursements se font depuis Stripe : la commande passe en « Remboursée » toute seule.</p>
      </section>
    </>
  );
}
