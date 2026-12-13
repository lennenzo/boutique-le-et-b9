'use client';
import { useState, Children } from 'react';

// Filtre par catégorie ; les cartes sont rendues côté serveur et passées en enfants.
export default function Catalog({ categories, cats, children }) {
  const [tab, setTab] = useState('Tous');
  const tabs = ['Tous', ...categories];
  return (
    <>
      <div className="section-head">
        <div>
          <h2 className="display">Nos scripts</h2>
          <p className="muted section-intro">Découvre nos créations pour ton serveur FiveM.</p>
        </div>
        {categories.length > 1 ? (
          <div className="pillnav" role="tablist" aria-label="Catégories">
            {tabs.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : undefined} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="grid">
        {Children.toArray(children).filter((_, i) => tab === 'Tous' || cats[i] === tab)}
      </div>
    </>
  );
}
