'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { saveProduct } from '@/lib/actions';
import { STICKERS } from '@/lib/stickers';
import Sticker from '@/components/Sticker';

const CATS = ['Serveur', 'Staff', 'Économie', 'Joueur', 'Pack'];
const FWS = ['ESX', 'QBCore', 'Qbox', 'ESX + QBCore', 'ESX + QBCore + Qbox', 'Standalone'];
const fmt = (c) => (c || c === 0 ? (c / 100).toFixed(2).replace('.', ',') : '');
const blank = { name: '', resource: '', short_desc: '', description: '', price: '', compare: '', framework: 'ESX', category: 'Serveur', version: '1.0.0', images: [], zip_url: '', zip_name: '', visible: true, position: 0, stickers: [] };

export default function ProductForm({ product }) {
  const router = useRouter();
  const editing = !!product;
  const init = editing ? { ...product, price: fmt(product.price_cents), compare: fmt(product.compare_cents), zip_url: product.zip_url || '', zip_name: product.zip_name || '', stickers: product.stickers || [] } : blank;
  const [f, setF] = useState(init);
  const [msg, setMsg] = useState(null);
  const [up, setUp] = useState('');
  const [pending, start] = useTransition();
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function send(file, folder) {
    const safe = file.name.replace(/[^\w.\-]+/g, '_');
    return upload(`${folder}/${safe}`, file, { access: 'public', handleUploadUrl: '/api/admin/upload', multipart: file.size > 20 * 1024 * 1024 });
  }

  async function onZip(e) {
    const file = (e.dataTransfer?.files || e.target.files)?.[0];
    if (!file) return;
    if (!/\.zip$/i.test(file.name)) return setMsg({ err: 'Le fichier doit être un .zip' });
    setUp('Envoi du zip…');
    setMsg(null);
    try {
      const b = await send(file, 'scripts');
      setF((x) => ({ ...x, zip_url: b.url, zip_name: file.name }));
    } catch (err) {
      setMsg({ err: `Zip non envoyé : ${err.message}` });
    }
    setUp('');
    if (e.target?.value) e.target.value = '';
  }

  async function onImages(e) {
    const files = [...(e.dataTransfer?.files || e.target.files || [])].filter((x) => /^(image|video)\//.test(x.type)).slice(0, 8);
    if (!files.length) return;
    setUp(`Envoi de ${files.length} fichier(s)…`);
    setMsg(null);
    try {
      const urls = [];
      for (const file of files) urls.push((await send(file, 'apercus')).url);
      setF((x) => ({ ...x, images: [...x.images, ...urls].slice(0, 8) }));
    } catch (err) {
      setMsg({ err: `Image non envoyée : ${err.message}` });
    }
    setUp('');
    if (e.target?.value) e.target.value = '';
  }

  const dropProps = (fn) => ({ onDragOver: (e) => e.preventDefault(), onDrop: (e) => { e.preventDefault(); fn(e); } });

  function submit(e) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await saveProduct({ ...f, id: product?.id });
      if (r?.error) return setMsg({ err: r.error });
      if (editing) {
        router.push('/admin/articles');
      } else {
        setF(blank);
        setMsg({ ok: 'Script publié ✓' });
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="card" style={{ flex: '1 1 440px', minWidth: 0, padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 17, color: '#fff' }}>{editing ? f.name || 'Modifier' : 'Ajouter un script'}</div>
        <span style={{ fontSize: 12, color: '#6F6596' }}>* obligatoire</span>
      </div>
      <label className="field">Nom affiché *<input className="input" value={f.name} onChange={set('name')} placeholder="ex. Boutique en jeu" required /></label>
      <label className="field">Nom de la ressource<input className="input" value={f.resource} onChange={set('resource')} placeholder="ex. boutique_b9r" /></label>
      <label className="field">Description courte<textarea className="input" rows={2} value={f.short_desc} onChange={set('short_desc')} placeholder="Ce que fait le script, en deux lignes" maxLength={300} /></label>
      <label className="field">Description complète (fiche du script)<textarea className="input" rows={6} value={f.description} onChange={set('description')} placeholder={'Fonctionnalités, dépendances, installation…'} /></label>
      <div className="grid2">
        <label className="field">Prix (€) *<input className="input" inputMode="decimal" value={f.price} onChange={set('price')} placeholder="0,01 minimum" required /></label>
        <label className="field">Prix barré (promo)<input className="input" inputMode="decimal" value={f.compare} onChange={set('compare')} placeholder="optionnel" /></label>
        <label className="field">Framework<select className="input" value={f.framework} onChange={set('framework')}>{FWS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">Catégorie<select className="input" value={f.category} onChange={set('category')}>{CATS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">Version<input className="input" value={f.version} onChange={set('version')} placeholder="1.0.0" /></label>
        <label className="field">Ordre d’affichage<input className="input" type="number" value={f.position} onChange={set('position')} /></label>
      </div>
      <div className="grid2">
        <label className="drop" {...dropProps(onZip)}>
          <strong>{f.zip_url ? 'Zip ✓' : 'Fichier .zip'}</strong>
          <small>{f.zip_name || 'Glisser ou cliquer'}</small>
          <input type="file" accept=".zip" onChange={onZip} style={{ display: 'none' }} />
        </label>
        <label className="drop" {...dropProps(onImages)}>
          <strong>Images / vidéo</strong>
          <small>{f.images.length ? `${f.images.length} fichier(s)` : 'Glisser ou cliquer'}</small>
          <input type="file" accept="image/*,video/mp4,video/webm" multiple onChange={onImages} style={{ display: 'none' }} />
        </label>
      </div>
      {f.images.length ? (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {f.images.map((u, i) => (
            <div key={u} style={{ position: 'relative' }}>
              <img src={u} alt="" className="thumb" style={{ width: 72, height: 48 }} />
              <button type="button" aria-label="Retirer l’image" onClick={() => setF((x) => ({ ...x, images: x.images.filter((_, j) => j !== i) }))}
                style={{ position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: '50%', border: 0, background: '#E11D48', color: '#fff', cursor: 'pointer', fontWeight: 800 }}>×</button>
            </div>
          ))}
        </div>
      ) : null}
      {up ? <div className="alert alert-ok">{up}</div> : null}
      <div className="field">
        <span>Stickers (4 max){f.compare ? ' · le « -X % » s’ajoute tout seul avec le prix barré' : ''}</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: '6px 2px' }}>
          {Object.entries(STICKERS).map(([k, st]) => {
            const on = f.stickers.includes(k);
            return (
              <button key={k} type="button" aria-pressed={on} title={on ? 'Retirer' : 'Ajouter'}
                onClick={() => setF((x) => ({ ...x, stickers: on ? x.stickers.filter((y) => y !== k) : x.stickers.length >= 4 ? x.stickers : [...x.stickers, k] }))}
                style={{ border: 0, background: 'transparent', padding: 4, cursor: 'pointer', opacity: on ? 1 : 0.35, filter: on ? 'none' : 'grayscale(.6)', transition: 'opacity .2s' }}>
                <Sticker s={{ key: k, ...st }} tilt={on ? -3 : 0} />
              </button>
            );
          })}
        </div>
      </div>
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 700 }}>
        <input type="checkbox" checked={f.visible} onChange={set('visible')} style={{ width: 18, height: 18, accentColor: '#8B5CF6' }} /> Visible sur la boutique
      </label>
      {msg?.err ? <div className="alert alert-err">{msg.err}</div> : null}
      {msg?.ok ? <div className="alert alert-ok">{msg.ok}</div> : null}
      <button className="btn btn-primary" style={{ minHeight: 48, fontSize: 15 }} disabled={pending || !!up}>
        {pending ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Publier le script'}
      </button>
    </form>
  );
}
