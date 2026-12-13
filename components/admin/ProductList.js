'use client';
import { useTransition, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toggleVisible, deleteProduct } from '@/lib/actions';
import { euros } from '@/lib/format';

export default function ProductList({ products }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [info, setInfo] = useState('');
  const run = (fn) => start(async () => {
    const r = await fn();
    setInfo(r?.info || '');
    router.refresh();
  });
  return (
    <section className="card" style={{ flex: '1 1 380px', minWidth: 0, padding: 22, opacity: pending ? 0.7 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ fontWeight: 800, fontSize: 17, color: '#fff' }}>Scripts</div>
        <span className="badge">{products.length}</span>
      </div>
      {info ? <div className="alert alert-ok" style={{ margin: '8px 0' }}>{info}</div> : null}
      {products.length === 0 ? (
        <div className="empty" style={{ padding: '34px 20px', marginTop: 8 }}>
          <div className="display" style={{ fontSize: 22 }}>Aucun script pour l’instant</div>
          Remplis le formulaire et clique sur « Publier » :<br />le script apparaît ici et sur la boutique.
        </div>
      ) : (
        products.map((p) => (
          <div key={p.id} className="row-item">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
              {p.image ? <img src={p.image} alt="" className="thumb" /> : <span className="thumb" />}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: '#fff' }}>{p.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {p.resource || p.slug} · {p.framework} · {euros(p.price_cents)}{p.has_zip ? '' : ' · zip manquant'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button type="button" className={p.visible ? 'badge' : 'badge badge-off'} style={{ border: 0, cursor: 'pointer' }} onClick={() => run(() => toggleVisible(p.id))}>
                {p.visible ? 'En ligne' : 'Masqué'}
              </button>
              <Link href={`/admin/articles/${p.id}`} className="btn btn-ghost btn-sm">Modifier</Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (confirm(`Supprimer « ${p.name} » ?`)) run(() => deleteProduct(p.id)); }}>Suppr.</button>
            </div>
          </div>
        ))
      )}
    </section>
  );
}
