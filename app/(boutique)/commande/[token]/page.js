import { notFound } from 'next/navigation';
import { getOrderByToken } from '@/lib/orders';
import { euros } from '@/lib/format';
import ClearCart from '@/components/ClearCart';
import CopyLink from '@/components/CopyLink';
import CopyText from '@/components/CopyText';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mes téléchargements', robots: { index: false } };

export default async function Commande({ params, searchParams }) {
  const { token } = await params;
  const { nouvelle } = await searchParams;
  const order = await getOrderByToken(token);
  if (!order) notFound();
  const refunded = order.status !== 'payee';
  return (
    <section className="wrap section" style={{ paddingTop: 48, maxWidth: 860 }}>
      {nouvelle ? <ClearCart /> : null}
      <div className="eyebrow">{nouvelle ? 'Paiement reçu, merci !' : 'Commande'}</div>
      <h1 className="display" style={{ fontSize: 52, margin: '8px 0 12px' }}>Tes téléchargements</h1>
      <p className="muted" style={{ margin: '0 0 8px' }}>
        Commande du {new Date(order.created_at).toLocaleDateString('fr-FR')} · {euros(order.amount_cents)}{order.email ? ` · ${order.email}` : ''}
      </p>
      <div className="card" style={{ padding: 18, margin: '18px 0 24px' }}>
        <div style={{ fontWeight: 800, color: 'var(--ink)', marginBottom: 6 }}>Garde ce lien précieusement</div>
        <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>C’est ton accès à vie à ces scripts et à leurs mises à jour. Ton code de commande : <b style={{ color: 'var(--ink)' }}>{order.token}</b></p>
        <CopyLink />
      </div>
      {refunded ? (
        <div className="alert alert-err">Cette commande a été remboursée : les téléchargements sont désactivés.</div>
      ) : (
        <div className="card" style={{ padding: 22 }}>
          {order.items.map((it) => (
            <div key={it.id} className="order-item">
            <div className="row-item">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
                {(it.images || [])[0] ? <img src={it.images[0]} alt="" className="thumb" /> : <span className="thumb" />}
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--ink)' }}>{it.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{it.version ? `Version ${it.version}` : ''}</div>
                </div>
              </div>
              {it.zip_url ? (
                <a className="btn btn-primary btn-sm" href={`/api/download/${order.token}/${it.id}`}>Télécharger</a>
              ) : (
                <span className="badge badge-off">Fichier bientôt disponible</span>
              )}
            </div>
            {it.licence_key ? (
              <div className="lic-box">
                <div className="lic-line">
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Clé de licence</span>
                  <code style={{ color: 'var(--ink)', fontWeight: 800 }}>{it.licence_key}</code>
                  <CopyText text={it.licence_key} />
                </div>
                <div className="lic-line lic-cfg">
                  <span className="muted">Dans le config.lua du script :</span>
                  <code>Config.Licence = '{it.licence_key}'</code>
                  <CopyText text={`Config.Licence = '${it.licence_key}'`} label="Copier la ligne" />
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {it.licence_status !== 'active'
                    ? 'Licence bloquée : contacte le support sur Discord.'
                    : it.licence_ip
                      ? `Active, liée au serveur ${it.licence_ip}. Pour changer de serveur, demande une réinitialisation au support.`
                      : 'Valable pour 1 serveur : elle se lie au premier serveur qui lance le script.'}
                </div>
              </div>
            ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
