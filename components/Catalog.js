'use client';
import { useState, Children } from 'react';

// Les cartes restent côté serveur ; seules les données publiques nécessaires au tri passent au client.
export default function Catalog({ categories, items, festive, guide, children }) {
  const [tab, setTab] = useState('Tous');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recommended');
  const tabs = ['Tous', ...categories];
  const normalize = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  const cards = Children.toArray(children);
  const rows = cards.map((card, i) => ({ card, ...items[i] })).filter(row => {
    const matchCategory = tab === 'Tous' || row.category === tab;
    const haystack = normalize([row.name, row.short_desc, row.framework, row.category].join(' '));
    return matchCategory && words.every(word => haystack.includes(word));
  });
  if (sort === 'price-asc') rows.sort((a,b) => a.price_cents - b.price_cents);
  if (sort === 'price-desc') rows.sort((a,b) => b.price_cents - a.price_cents);
  return (
    <>
      <div className="section-head catalog-heading">
        <div>
          <h2 className="display">Nos scripts</h2>
          <p className="muted section-intro">{items.length} script{items.length !== 1 ? "s" : ""} disponible{items.length !== 1 ? "s" : ""} pour ton serveur FiveM.</p>
        </div>
        {festive && <img className="catalog-holiday-gifts" src="/images/noel-gifts.webp" alt="" aria-hidden="true" loading="lazy" />}
      </div>
      {items.length > 1 && (
        <div className="catalog-toolbar">
          {categories.length > 1 && <div className="pillnav catalog-categories" aria-label="Catégories">
            {tabs.map(t => <button key={t} type="button" aria-pressed={tab === t} className={tab === t ? 'on' : undefined} onClick={() => setTab(t)}>{t}</button>)}
          </div>}
          <div className="catalog-controls">
            <label className="catalog-search"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" aria-label="Rechercher un script" placeholder="Rechercher un script…" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <select className="input catalog-sort" aria-label="Trier les scripts" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="recommended">Par défaut</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
          </div>
          <span className="catalog-results" aria-live="polite">{rows.length} script{rows.length !== 1 ? 's' : ''}</span>
        </div>
      )}
      {rows.length ? (
        <div className={guide ? "catalog-split" : undefined}>
          <div className="grid product-grid">{rows.map(row => row.card)}</div>
          {guide}
        </div>
      ) : <div className="empty">Aucun script ne correspond à ta recherche. <button className="btn btn-ghost" onClick={() => {setQuery(''); setTab('Tous')}}>Réinitialiser</button></div>}

    </>
  );
}
