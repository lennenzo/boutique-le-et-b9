'use client';
import { useTransition, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toggleVisible, deleteProduct } from '@/lib/actions';
import { euros } from '@/lib/format';
import AdminIcon from './AdminIcon';

export default function ProductList({products}) {
  const router=useRouter();
  const [pending,start]=useTransition();
  const [info,setInfo]=useState(null);
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('all');
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const rows=products.filter(p=>(status==='all'||(status==='online'?p.visible:!p.visible))&&norm([p.name,p.resource,p.category,p.framework].join(' ')).includes(norm(query).trim()));
  const run=fn=>start(async()=>{setInfo(null);try{const r=await fn();setInfo({ok:r?.info||'Modification enregistrée.'});router.refresh()}catch{setInfo({err:'La modification a échoué. Réessaie.'})}});
  return <section className="card admin-section admin-list">
    <div className="admin-list-controls"><div className="admin-tabs" aria-label="Statut des scripts">{[['all','Tous',products.length],['online','En ligne',products.filter(p=>p.visible).length],['hidden','Masqués',products.filter(p=>!p.visible).length]].map(([value,label,n])=><button key={value} type="button" className={status===value?'active':''} aria-pressed={status===value} onClick={()=>setStatus(value)}>{label} <span>{n}</span></button>)}</div><label className="admin-search"><AdminIcon name="search" size={16}/><input aria-label="Rechercher un script" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un script…"/></label></div>
    {info && <div className={'alert '+(info.err?'alert-err':'alert-ok')} role="status">{info.err||info.ok}</div>}
    {rows.length ? <div className="table-box"><table className="t admin-product-table"><thead><tr><th>Script</th><th>Catégorie</th><th>Prix</th><th>Statut</th><th>Actions</th></tr></thead><tbody>
      {rows.map(p=><tr key={p.id}><td><Link href={`/admin/articles/${p.id}`} className="admin-product-cell">{p.image && !/\.(mp4|webm)(\?|$)/i.test(p.image)?<img src={p.image} alt=""/>:<span className="admin-thumb-placeholder"><AdminIcon name="image"/></span>}<div><strong>{p.name}</strong><small>{p.framework} · {p.resource||p.slug}</small>{!p.has_zip && <small className="admin-warning">ZIP manquant</small>}</div></Link></td><td>{p.category}</td><td><strong>{euros(p.price_cents)}</strong>{p.compare_cents>p.price_cents&&<s className="admin-old-price">{euros(p.compare_cents)}</s>}</td><td><button disabled={pending} type="button" className={'admin-status '+(p.visible?'ok':'neutral')} onClick={()=>run(()=>toggleVisible(p.id))} title={p.visible?'Masquer le script':'Publier le script'}><i/>{p.visible?'En ligne':'Masqué'}</button></td><td><div className="admin-table-actions"><Link href={`/admin/articles/${p.id}`} className="btn btn-ghost btn-sm"><AdminIcon name="edit" size={15}/> Modifier</Link><button disabled={pending} type="button" className="admin-icon-btn danger" aria-label={`Supprimer ${p.name}`} onClick={()=>{if(confirm(`Supprimer « ${p.name} » ?`))run(()=>deleteProduct(p.id))}}><AdminIcon name="trash" size={17}/></button></div></td></tr>)}
      </tbody></table></div>:<div className="admin-empty"><AdminIcon name="box" size={30}/><strong>{products.length?'Aucun résultat':'Aucun script'}</strong><p>{products.length?'Modifie ta recherche ou le filtre.':'Crée ton premier script pour commencer.'}</p>{!products.length&&<Link href="/admin/articles/nouveau" className="btn btn-primary">Nouveau script</Link>}</div>}
    <div className="admin-list-footer" aria-live="polite">{rows.length} / {products.length} script{products.length===1?'':'s'}</div>
  </section>;
}
