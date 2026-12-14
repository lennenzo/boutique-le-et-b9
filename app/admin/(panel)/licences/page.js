import { sql, ensureSchema } from '@/lib/db';
import { REASONS } from '@/lib/licences';
import { resetLicence, toggleBlockLicence, createManualLicence } from '@/lib/actions';
import AdminIcon from '@/components/admin/AdminIcon';

export const dynamic = 'force-dynamic';

const when = (d) => (d ? new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Paris' }) : '—');

export default async function Licences({ searchParams }) {
  await ensureSchema();
  const { q = '' } = await searchParams;
  const term = String(q).trim().slice(0, 100);
  const like = `%${term}%`;
  const rows = term
    ? await sql`SELECT * FROM store_b9r_licences
        WHERE key ILIKE ${like} OR coalesce(email,'') ILIKE ${like} OR product_name ILIKE ${like}
           OR coalesce(ip,'') ILIKE ${like} OR coalesce(hostname,'') ILIKE ${like}
        ORDER BY created_at DESC LIMIT 300`
    : await sql`SELECT * FROM store_b9r_licences ORDER BY created_at DESC LIMIT 300`;
  const [k] = await sql`SELECT
      count(*) FILTER (WHERE status = 'active' AND ip IS NOT NULL)::int AS actives,
      count(*) FILTER (WHERE status = 'active' AND ip IS NULL)::int AS attente,
      count(*) FILTER (WHERE status <> 'active')::int AS bloquees,
      (SELECT count(*) FROM store_b9r_licence_logs WHERE created_at > now() - interval '24 hours')::int AS refus
    FROM store_b9r_licences`;
  const logs = await sql`SELECT * FROM store_b9r_licence_logs ORDER BY created_at DESC LIMIT 30`;
  const products = await sql`SELECT id, name FROM store_b9r_products ORDER BY name`;
  const metrics = [
    ['Actives', k.actives, 'check'],
    ['En attente du 1er démarrage', k.attente, 'clipboard'],
    ['Bloquées', k.bloquees, 'x'],
    ['Démarrages refusés (24 h)', k.refus, 'eye'],
  ];
  return (
    <>
      <div className="admin-head"><div><h1>Licences</h1><p>Une clé par script acheté. Elle se lie au premier serveur qui la lance : ailleurs, le script refuse de démarrer.</p></div></div>
      <div className="admin-kpis">{metrics.map(([label, value, icon]) => <div key={label} className="admin-kpi card"><div className="admin-kpi-label"><span>{label}</span><AdminIcon name={icon} /></div><strong>{value}</strong></div>)}</div>

      <section className="card admin-section">
        <div className="admin-section-head"><h2>Toutes les licences</h2><span className="muted">{rows.length} affichée{rows.length > 1 ? 's' : ''}</span></div>
        <form className="lic-search" action="/admin/licences">
          <input className="input" name="q" defaultValue={term} placeholder="Chercher une clé, un e-mail, un script, une IP…" />
          <button className="btn btn-ghost btn-sm" type="submit"><AdminIcon name="search" size={15} /> Chercher</button>
          {term ? <a className="btn btn-ghost btn-sm" href="/admin/licences">Effacer</a> : null}
        </form>
        {rows.length ? (
          <div className="table-box"><table className="t lic-table"><thead><tr><th>Clé</th><th>Script</th><th>Client</th><th>Serveur lié</th><th>Dernier contrôle</th><th>Statut</th><th></th></tr></thead><tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td><code className="lic-key">{l.key}</code></td>
                <td>{l.product_name || '—'}</td>
                <td>{l.email || <span className="muted">{l.note || '—'}</span>}</td>
                <td>{l.ip ? <><div>{l.ip}</div>{l.hostname ? <div className="muted lic-host">{l.hostname}</div> : null}</> : <span className="muted">Pas encore lancé</span>}</td>
                <td>{when(l.last_check)}{l.checks ? <div className="muted lic-host">{l.checks} contrôle{l.checks > 1 ? 's' : ''}</div> : null}</td>
                <td>{l.status !== 'active'
                  ? <span className="admin-status off"><i />Bloquée</span>
                  : l.ip ? <span className="admin-status ok"><i />Active</span> : <span className="admin-status neutral"><i />En attente</span>}</td>
                <td><div className="lic-actions">
                  {l.ip ? <form action={resetLicence.bind(null, l.id)}><button className="btn btn-ghost btn-sm" type="submit" title="Délie l’IP : le prochain serveur qui lance le script prendra la licence">Réinitialiser le serveur</button></form> : null}
                  <form action={toggleBlockLicence.bind(null, l.id)}><button className="btn btn-ghost btn-sm" type="submit">{l.status === 'active' ? 'Bloquer' : 'Débloquer'}</button></form>
                </div></td>
              </tr>
            ))}
          </tbody></table></div>
        ) : <div className="admin-empty"><AdminIcon name="tag" size={30} /><strong>{term ? 'Aucune licence trouvée' : 'Aucune licence pour le moment'}</strong><p>Chaque achat crée une clé automatiquement.</p></div>}
      </section>

      <div className="lic-grid">
        <section className="card admin-section">
          <div className="admin-section-head"><h2>Démarrages refusés</h2><span className="muted">30 derniers</span></div>
          {logs.length ? (
            <div className="table-box"><table className="t"><thead><tr><th>Date</th><th>Clé</th><th>Serveur</th><th>Raison</th></tr></thead><tbody>
              {logs.map((g) => (
                <tr key={g.id}>
                  <td>{when(g.created_at)}</td>
                  <td><code className="lic-key">{g.key || '—'}</code>{g.product ? <div className="muted lic-host">{g.product}</div> : null}</td>
                  <td>{g.ip || '—'}{g.hostname ? <div className="muted lic-host">{g.hostname}</div> : null}</td>
                  <td><span className="admin-status off"><i />{REASONS[g.reason] || g.reason}</span></td>
                </tr>
              ))}
            </tbody></table></div>
          ) : <div className="admin-empty"><AdminIcon name="check" size={30} /><strong>Aucun refus</strong><p>Si quelqu’un lance un script sur un autre serveur, ça s’affichera ici.</p></div>}
        </section>
        <section className="card admin-section">
          <div className="admin-section-head"><h2>Offrir une licence</h2></div>
          <p className="muted" style={{ fontSize: 13, margin: '0 0 14px' }}>Pour un ami, un partenaire ou une vente faite hors du site.</p>
          {products.length ? (
            <form action={createManualLicence} className="lic-form">
              <label>Script<select className="input" name="product" required>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
              <label>E-mail (facultatif)<input className="input" name="email" type="email" placeholder="client@exemple.fr" /></label>
              <label>Note (facultatif)<input className="input" name="note" placeholder="Ex. vendu sur Discord" /></label>
              <button className="btn btn-primary btn-sm" type="submit"><AdminIcon name="plus" size={15} /> Créer la clé</button>
            </form>
          ) : <p className="muted">Ajoute d’abord un script.</p>}
        </section>
      </div>
    </>
  );
}
