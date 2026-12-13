'use client';
import { useState, Children } from 'react';
import { CATEGORIES } from '@/lib/categories';

const icons = {
  Tous: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  Promotions: 'M3 3h8l10 10-8 8L3 11V3zM7.5 7.5h.01M10 15l5-5M10 10h.01M15 15h.01',
  Serveur: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h4M12 17h4',
  Staff: 'M12 3l8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3zM9 12l2 2 4-4',
  Joueur: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a8 8 0 0 1 16 0v2',
  'Métiers': 'M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 13v2h4v-2',
  'Police & Justice': 'M12 3l8 4v5c0 4-4 8-8 9-4-1-8-5-8-9V7l8-4zM12 8v8M8 12h8',
  'EMS & Secours': 'M8 3h8v5h5v8h-5v5H8v-5H3V8h5V3z',
  'Économie': 'M12 3v18M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H7',
  Inventaire: 'M3 7h18v14H3zM8 7V3h8v4M3 12h18M10 12v2h4v-2',
  'Véhicules': 'M3 17v-6l3-6h12l3 6v6H3zM3 11h18M6 17v3M18 17v3M7 14h2M15 14h2',
  Immobilier: 'M3 11l9-8 9 8M5 10v11h14V10M9 21v-7h6v7',
  'Illégal': 'M12 3v18M4 7h16M8 7l-4 7h8L8 7zM16 7l-4 7h8l-4-7z',
  'Interface & HUD': 'M3 4h18v16H3zM3 8h18M7 12h4v4H7zM14 12h3M14 16h3',
  Mapping: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15M15 6v15',
  'Téléphone & Radio': 'M7 3h10v18H7zM10 6h4M11 18h2M3 8v5M21 8v5',
  'Discord & Logs': 'M4 4h16v12H8l-4 4V4zM8 8h8M8 12h5',
  Pack: 'M12 3l9 5v9l-9 5-9-5V8l9-5zM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5',
};
function CategoryIcon({ name }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name] || icons.Tous}/></svg>;
}
const normalize = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const hasPromo = p => Number(p.compare_cents) > Number(p.price_cents) && Number(p.price_cents) > 0;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function Catalog({ categories, items, festive, guide, children, initialQuery = '', initialPromo = false, dbError = false }) {
  const [tab, setTab] = useState(initialPromo ? 'Promotions' : 'Tous');
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('recommended');
  const tabs = ['Tous', 'Promotions', ...new Set([...CATEGORIES, ...categories])];
  const count = t => t === 'Tous' ? items.length : t === 'Promotions' ? items.filter(hasPromo).length : items.filter(p => p.category === t).length;
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  const cards = Children.toArray(children);
  const rows = cards.map((card, i) => ({ card, ...items[i] })).filter(row => {
    const matchCategory = tab === 'Tous' || (tab === 'Promotions' ? hasPromo(row) : row.category === tab);
    const haystack = normalize([row.name, row.short_desc, row.framework, row.category, row.resource].join(' '));
    return matchCategory && words.every(word => haystack.includes(word));
  });
  if (sort === 'price-asc') rows.sort((a,b) => a.price_cents - b.price_cents);
  if (sort === 'price-desc') rows.sort((a,b) => b.price_cents - a.price_cents);
  if (sort === 'promo') rows.sort((a,b) => (hasPromo(b) ? 1-b.price_cents/b.compare_cents : 0) - (hasPromo(a) ? 1-a.price_cents/a.compare_cents : 0));
  const reset = () => {setQuery('');setTab('Tous');setSort('recommended')};
  return (
    <>
      <div className="section-head catalog-heading">
        <div>
          <h2 className="display">Nos scripts</h2>
          <p className="muted section-intro">{plural(items.length, 'script')} disponible{items.length === 1 ? '' : 's'} pour ton serveur FiveM.</p>
        </div>
        {festive && <img className="catalog-holiday-gifts" src="/images/noel-gifts.webp" alt="" aria-hidden="true" loading="lazy" />}
      </div>
      <div className="catalog-explorer">
        <div className="catalog-explorer-head">
          <h3>Explorer les catégories</h3>
          <div className="catalog-controls">
            <label className="catalog-search" htmlFor="catalog-query"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input id="catalog-query" type="search" aria-label="Rechercher dans le catalogue" placeholder="Nom, framework, catégorie…" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <select className="input catalog-sort" aria-label="Trier les scripts" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="recommended">Recommandés</option>
              <option value="promo">Meilleures promos</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
          </div>
        </div>
        <div className="category-grid" aria-label="Catégories de scripts">
          {tabs.map(t => {
            const n = count(t);
            return <button key={t} type="button" aria-pressed={tab === t} className={`category-button${tab === t ? ' active' : ''}${t === 'Promotions' ? ' category-promo' : ''}${n === 0 ? ' category-empty' : ''}`} onClick={() => setTab(t)} aria-label={`${t === 'Tous' ? 'Tous les scripts' : t} : ${plural(n,'script')}`}>
              <span className="category-icon"><CategoryIcon name={t}/></span><span className="category-text">{t === 'Tous' ? 'Tous les scripts' : t}</span><span className="category-count">{n}</span>
            </button>;
          })}
        </div>
      </div>
      <div className="catalog-result-bar">
        <div><h3>{tab === 'Tous' ? 'Tous les scripts' : tab}</h3><span className="catalog-results" aria-live="polite">{plural(rows.length,'résultat')}</span></div>
        {(tab !== 'Tous' || query || sort !== 'recommended') && <button className="catalog-reset" type="button" onClick={reset}>Réinitialiser</button>}
      </div>
      {guide ? (
        <div className="catalog-split">
          {rows.length ? <div className="grid product-grid">{rows.map(row => row.card)}</div> : <EmptyResult dbError={dbError} items={items} tab={tab} query={query} reset={reset}/>}
          {guide}
        </div>
      ) : rows.length ? <div className="grid product-grid">{rows.map(row => row.card)}</div> : <EmptyResult dbError={dbError} items={items} tab={tab} query={query} reset={reset}/>}
    </>
  );
}

function EmptyResult({dbError, items, tab, query, reset}) {
  const message = dbError ? 'Reviens dans quelques minutes.' : query ? 'Aucun script ne correspond à ta recherche.' : tab === 'Promotions' ? 'Aucune promotion en cours.' : tab !== 'Tous' ? 'Aucun script publié dans cette catégorie pour le moment.' : 'Les prochains scripts seront disponibles ici.';
  return <div className="empty catalog-empty-state"><CategoryIcon name={tab}/><strong>{dbError ? 'Boutique en maintenance' : 'Aucun script disponible'}</strong><p>{message}</p>{items.length > 0 && <button className="btn btn-ghost" onClick={reset}>Voir tous les scripts</button>}</div>;
}
