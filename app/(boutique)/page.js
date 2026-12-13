import Link from 'next/link';
import { listProducts, getPublicStats, getSetting } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import Catalog from '@/components/Catalog';
import ProductPrice from '@/components/ProductPrice';
import { euros } from '@/lib/format';

export const dynamic = 'force-dynamic';

const Check = () => (
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);

const steps = [
  ['Choisis ton script', 'Aperçus, framework et version sur chaque fiche.', 'M4 5h16v14H4zM4 10h16M9 10v9'],
  ['Paie par carte', 'Paiement sécurisé par Stripe, directement sur le site.', 'M3 5h18v14H3zM3 10h18M7 15h4'],
  ['Télécharge et ensure', 'Ton lien de téléchargement est disponible après le paiement. Les mises à jour sont incluses.', 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'],
];


function PurchaseSteps({ festive, compact = false }) {
  return (
    <section id="etapes" className={compact ? 'purchase-guide card' : 'process-section'}>
      <div className={compact ? 'purchase-guide-inner' : 'wrap section'}>
        <div className={compact ? 'section-head guide-heading' : `section-head process-heading${festive ? ' process-festive' : ''}`}>
          {!compact && festive && <img className="process-branch process-branch-left" src="/images/noel-corner-left.webp" alt="" aria-hidden="true" loading="lazy" />}
          <div><h2 className="display">{compact ? 'Comment ça marche ?' : 'Trois étapes, c’est tout.'}</h2><p className="muted section-intro">De ton choix à ton serveur.</p></div>
          {!compact && festive && <img className="process-branch process-branch-right" src="/images/noel-corner-right.webp" alt="" aria-hidden="true" loading="lazy" />}
        </div>
        <div className="steps">
          {steps.map(([title, desc, path], i) => (
            <div key={title} className="card step">
              <div className="step-top"><span className="step-icon"><svg aria-hidden="true" viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg></span><span className="step-number">Étape {i+1}</span></div>
              <div className="guide-step-text"><h3>{title}</h3><p>{desc}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const initialQuery = typeof params?.q === 'string' ? params.q.slice(0,150) : '';
  const initialPromo = params?.offres === '1';
  let products = [];
  let stats = { scripts: 0, clients: 0, commandes: 0, telechargements: 0 };
  let dbError = false;
  let festive = true;
  try {
    [products, stats, festive] = await Promise.all([listProducts(), getPublicStats(), getSetting('deco_stickers', true)]);
  } catch (e) {
    console.error('[store_b9r] base de données indisponible :', e.message);
    dbError = true;
  }
  const offers = products.filter(p => Number(p.compare_cents) > Number(p.price_cents) && Number(p.price_cents) > 0)
    .sort((a,b) => (1-b.price_cents/b.compare_cents) - (1-a.price_cents/a.compare_cents));
  const featured = offers[0] || products.find(p => (p.images || []).length) || products[0];
  const hasOffer = offers.length > 0;
  const saved = hasOffer ? featured.compare_cents - featured.price_cents : 0;
  const img = featured?.images?.[0];
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const discord = process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/m9pXzKJ8Br';

  return (
    <>
      <section className="hero-wrap wrap">
        <div className="hero">
          <div className="hero-copy">
            {festive && <img className="hero-holiday-branch" src="/images/noel-corner-right.webp" alt="" aria-hidden="true" fetchPriority="high" />}
            {festive && <div className="chip"><span className="chip-dot" /> Édition de Noël {hasOffer && <><span className="chip-line" /> Offres de fin d’année</>}</div>}
            <h1 className="display">Scripts FiveM,<br /><span className="grad-text">prêts à l’emploi.</span></h1>
            <p className="hero-description">Faits et testés sur nos propres serveurs par B9R &amp; Lennenzo. Tu paies, tu télécharges, tu ensure.</p>
            <div className="hero-actions">
              <a href="#scripts" className="btn btn-primary">Découvrir les scripts <span aria-hidden="true">→</span></a>
              {hasOffer ? <Link href="/?offres=1#scripts" className="btn btn-ghost hero-promo-link"><span aria-hidden="true">%</span> Voir les promotions</Link> : <Link href="/compte" className="btn btn-ghost">Mes achats</Link>}
            </div>
            <div className="checks">
              <span><Check />Paiement sécurisé</span>
              <span><Check />Accès immédiat</span>
              <span><Check />Config en français</span>
            </div>
          </div>
          <div id={hasOffer ? "promotions" : undefined} className={`hero-media${hasOffer ? " hero-offer" : ""}`}>
            {festive && hasOffer && <img src="/images/noel-corner-left.webp" className="promo-holiday-branch" alt="" aria-hidden="true" fetchPriority="high" />}
            <div className="hero-media-top">
              <div className="hero-media-label">{hasOffer ? <span className="offer-label">{festive ? "Offres de Noël" : "Promotion en vedette"}</span> : <>B9R &amp; LENNENZO <span>·</span> FIVEM</>}</div>
              <span className="hero-live"><i/> Testé sur nos serveurs</span>
            </div>
            <div className="showcase">
              {featured ? (
                <Link href={`/script/${featured.slug}`} className="featured-link" aria-label={`Découvrir ${featured.name}`}>
                  {img ? <img className="featured-image" src={img} alt={`Aperçu en jeu : ${featured.name}`} fetchPriority="high" /> : <div className="ph featured-image">Aperçu à venir</div>}
                  <div className="featured-caption">
                    <div><span>{hasOffer ? "SCRIPT EN PROMOTION" : "APERÇU EN JEU"}</span><strong>{featured.name}</strong></div>
                    <div className="feature-arrow"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg></div>
                  </div>
                  {hasOffer && <div className="featured-price-wrap"><ProductPrice product={featured} className="featured-price" /><span className="featured-saving">Économise {euros(saved)}</span></div>}
                </Link>
              ) : (
                <div className="show-empty"><span className="code-mark">{'{ }'}</span><strong>Scripts FiveM</strong><span>Les aperçus seront bientôt disponibles.</span></div>
              )}
            </div>
            <div className="media-footer"><span><i /> Scripts développés par nos soins</span>{hasOffer ? <Link href="/?offres=1#scripts" className="all-offers-link">Toutes les promos ({offers.length}) <span aria-hidden="true">→</span></Link> : <span>FiveM Ready</span>}</div>
          </div>
        </div>
      </section>

      <section id="scripts" className="wrap section catalog-section">
        <Catalog key={`${initialQuery}-${initialPromo}`} categories={categories} items={products.map(p => ({ category: p.category, name: p.name, short_desc: p.short_desc, framework: p.framework, resource: p.resource, price_cents: p.price_cents, compare_cents: p.compare_cents }))} festive={festive} guide={products.length === 1 ? <PurchaseSteps festive={festive} compact /> : null} initialQuery={initialQuery} initialPromo={initialPromo} dbError={dbError}>
          {products.map(p => <ProductCard key={p.id} p={p} />)}
        </Catalog>
      </section>

      {products.length !== 1 && <PurchaseSteps festive={festive} />}

      <section className="wrap metrics-section" aria-label="Statistiques de la boutique">
        <div className="stats">
          {[
            ['Scripts en ligne', stats.scripts],
            ['Clients', stats.clients],
            ['Téléchargements', stats.telechargements],
            ['Commandes', stats.commandes],
          ].map(([label, value]) => (
            <div key={label} className="stat">
              <div className="stat-val">{Number(value || 0).toLocaleString('fr-FR')}</div>
              <div className="stat-lbl">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {discord && (
        <section className="wrap section support-section">
          <div className={`cta${festive ? ' cta-holiday' : ''}`}>
            <div className="cta-copy">
              <h2 className="display">Une question avant d’acheter ?</h2>
              <p>On répond nous-mêmes sur le Discord.</p>
              <a href={discord} className="btn btn-white" target="_blank" rel="noreferrer">Rejoindre le Discord <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg></a>
            </div>
            {festive && <img className="cta-holiday-gifts" src="/images/noel-gifts.webp" alt="" aria-hidden="true" loading="lazy" />}
          </div>
        </section>
      )}
    </>
  );
}
