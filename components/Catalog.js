'use client';
import { useState, Children } from 'react';
import { CATEGORIES } from '@/lib/categories';

const paths = {
  search: 'M16 16l4 4M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z',
  filter: 'M4 6h16M7 12h10M10 18h4',
  sort: 'M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4',
  promo: 'M3 3h8l10 10-8 8L3 11V3zM7.5 7.5h.01M10 15l5-5M10 10h.01M15 15h.01',
  empty: 'M4 7h16v14H4zM4 7l3-4h10l3 4M9 11h6',
};
function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
const normalize = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const hasPromo = p => Number(p.compare_cents) > Number(p.price_cents) && Number(p.price_cents) > 0;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function Catalog({ categories, items, festive, guide, children, initialQuery = '', initialPromo = false, dbError = false }) {
  const [category, setCategory] = useState('');
  const [promoOnly, setPromoOnly] = useState(initialPromo);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('recommended');
  const allCategories = [...new Set([...CATEGORIES, ...categories])].sort((a,b) => a.localeCompare(b,'fr'));
  const available = allCategories.filter(c => items.some(p => p.category === c));
  const upcoming = allCategories.filter(c => !available.includes(c));
  const promoCount = items.filter(hasPromo).length;
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  const cards = Children.toArray(children);
  const rows = cards.map((card, i) => ({ card, ...items[i] })).filter(row => {
    const haystack = normalize([row.name, row.short_desc, row.framework, row.category, row.resource].join(' '));
    return (!category || row.category === category) && (!promoOnly || hasPromo(row)) && words.every(word => haystack.includes(word));
  });
  if (sort === 'price-asc') rows.sort((a,b) => a.price_cents - b.price_cents);
  if (sort === 'price-desc') rows.sort((a,b) => b.price_cents - a.price_cents);
  if (sort === 'promo') rows.sort((a,b) => (hasPromo(b) ? 1-b.price_cents/b.compare_cents : 0) - (hasPromo(a) ? 1-a.price_cents/a.compare_cents : 0));
  const filtered = category || promoOnly || query || sort !== 'recommended';
  const reset = () => {setQuery('');setCategory('');setPromoOnly(false);setSort('recommended')};
  const result = rows.length ? <div className="grid product-grid">{rows.map(row => row.card)}</div> :
    <EmptyResult dbError={dbError} items={items} category={category} promoOnly={promoOnly} query={query} reset={reset}/>;

  return (
    <>
      <div className="catalog-heading clean-catalog-heading">
        {festive && <img className="catalog-christmas-branch" src="/images/noel-corner-left.webp" alt="" aria-hidden="true" loading="lazy"/>}
        <div><h2 className="display">Nos scripts</h2><p className="muted section-intro">Trouve le script adapté à ton serveur.</p></div>
        <span className="catalog-total">{plural(items.length, 'script')} disponible{items.length === 1 ? '' : 's'}</span>
      </div>
      <div className="clean-catalog-tools" aria-label="Filtres du catalogue">
        <div className="catalog-tabs" aria-label="Type d'offre">
          <button type="button" className={!promoOnly ? 'active' : ''} aria-pressed={!promoOnly} onClick={() => setPromoOnly(false)}>Tous les scripts</button>
          <button type="button" className={promoOnly ? 'active' : ''} aria-pressed={promoOnly} onClick={() => setPromoOnly(true)}>Promotions{promoCount > 0 && <span>{promoCount}</span>}</button>
        </div>
        <div className="catalog-compact-controls">
          <label className="clean-catalog-search" htmlFor="catalog-query">
            <Icon name="search" size={17}/>
            <input id="catalog-query" type="search" aria-label="Rechercher dans le catalogue" placeholder="Rechercher…" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
          <label className="clean-catalog-select">
            <Icon name="filter" size={17}/>
            <select aria-label="Filtrer par catégorie" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Catégories</option>
              {available.length > 0 && <optgroup label="Disponibles">{available.map(c => <option key={c} value={c}>{c}</option>)}</optgroup>}
              {upcoming.length > 0 && <optgroup label="Autres catégories">{upcoming.map(c => <option key={c} value={c}>{c}</option>)}</optgroup>}
            </select>
          </label>
          <label className="clean-catalog-select clean-sort">
            <Icon name="sort" size={17}/>
            <select aria-label="Trier les scripts" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="recommended">Trier</option>
              <option value="promo">Meilleures promos</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
          </label>
        </div>
      </div>
      <div className="clean-catalog-result">
        <span className="catalog-results" aria-live="polite">{plural(rows.length,'résultat')}{category ? ` · ${category}` : ''}</span>
        {filtered && <button className="catalog-reset" type="button" onClick={reset}>Effacer les filtres</button>}
      </div>
      {result}
    </>
  );
}

function EmptyResult({dbError, items, category, promoOnly, query, reset}) {
  const message = dbError ? 'Reviens dans quelques minutes.' : query ? 'Aucun script ne correspond à ta recherche.' : promoOnly ? 'Aucune promotion ne correspond aux filtres.' : category ? 'Aucun script publié dans cette catégorie pour le moment.' : 'Les prochains scripts seront disponibles ici.';
  return <div className="empty catalog-empty-state"><Icon name="empty" size={32}/><strong>{dbError ? 'Boutique en maintenance' : 'Aucun script disponible'}</strong><p>{message}</p>{items.length > 0 && <button className="btn btn-ghost" onClick={reset}>Voir tous les scripts</button>}</div>;
}
