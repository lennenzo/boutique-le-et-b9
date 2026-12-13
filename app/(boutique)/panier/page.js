'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';
import { euros } from '@/lib/format';

export default function Panier() {
  const { items, remove, loaded } = useCart();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const total = items.reduce((s, x) => s + (x.price_cents || 0), 0);

  async function payer() {
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: items.map((x) => x.id) }),
      });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error || 'Paiement indisponible');
      window.location.href = j.url;
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <section className="wrap section" style={{ paddingTop: 48, maxWidth: 860 }}>
      <div className="eyebrow">Ta commande</div>
      <h1 className="display" style={{ fontSize: 52, margin: '8px 0 24px' }}>Panier</h1>
      {!loaded ? null : items.length === 0 ? (
        <div className="empty">
          <div className="display" style={{ fontSize: 24 }}>Ton panier est vide</div>
          <p style={{ margin: '8px 0 20px' }}>Jette un œil au catalogue.</p>
          <Link href="/#scripts" className="btn btn-primary">Voir les scripts</Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 22 }}>
          {items.map((x) => (
            <div key={x.id} className="row-item">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
                {x.image ? <img src={x.image} alt="" className="thumb" /> : <span className="thumb" />}
                <Link href={`/script/${x.slug}`} style={{ fontWeight: 800, color: 'var(--ink)' }}>{x.name}</Link>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="price" style={{ fontSize: 20 }}>{euros(x.price_cents)}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(x.id)}>Retirer</button>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center', marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
            <div>
              <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>Total TTC</div>
              <div className="price" style={{ fontSize: 34 }}>{euros(total)}</div>
            </div>
            <button type="button" className="btn btn-primary btn-round" onClick={payer} disabled={busy || total < 50}>
              {busy ? 'Redirection…' : 'Payer par carte'} <span className="ico">→</span>
            </button>
          </div>
          {total < 50 ? <div className="alert alert-err" style={{ marginTop: 14 }}>Le paiement par carte demande un panier d’au moins 0,50 € (règle de Stripe). Ajoute un autre script pour continuer.</div> : null}
          {err ? <div className="alert alert-err" style={{ marginTop: 14 }}>{err}</div> : null}
          <p className="muted" style={{ fontSize: 12, margin: '14px 0 0' }}>Paiement sécurisé par Stripe. Les prix sont vérifiés au moment du paiement. Codes promo acceptés sur la page de paiement.</p>
        </div>
      )}
    </section>
  );
}
