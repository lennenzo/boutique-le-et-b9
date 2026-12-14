import Link from 'next/link';
import { listProducts, getPublicStats, getSetting } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import Catalog from '@/components/Catalog';
import ProductPrice from '@/components/ProductPrice';
import { displayProductName } from '@/lib/format';
import Sticker from '@/components/Sticker';
import { SantaPortrait } from '@/components/Decor';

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
  const img = featured?.images?.[0];
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const discord = process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/m9pXzKJ8Br';

  return (
    <>
      <section className="wrap clean-hero-wrap">
        <div className={`clean-hero${festive ? ' clean-hero-christmas' : ''}`}>
          <div className="clean-hero-copy">
            {festive && <p className="clean-season"><span/> La boutique de Noël</p>}
            <h1>Des scripts FiveM<br/> pour ton serveur.</h1>
            <p className="clean-hero-description">Des ressources créées et testées par B9R &amp; Lennenzo, faciles à installer et configurables en français.</p>
            <div className="hero-actions">
              <a href="#scripts" className="btn btn-primary">Découvrir les scripts <span aria-hidden="true">→</span></a>
              {hasOffer && <Link href="/?offres=1#scripts" className="clean-text-link">Voir les promotions <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M7 17 17 7M7 7h10v10"/></svg></Link>}
            </div>
            <div className="clean-trust">
              <span><Check />Paiement sécurisé</span><span><Check />Téléchargement immédiat</span>
            </div>
          </div>
          {festive && <SantaPortrait />}
          <div className="clean-hero-feature" id={hasOffer ? "promotions" : undefined}>
            {featured ? (
              <Link href={`/script/${featured.slug}`} className="clean-feature-link" aria-label={`Découvrir ${displayProductName(featured.name)}`}>
                <div className="clean-feature-image">
                  {img ? <img src={img} alt={`Aperçu en jeu : ${displayProductName(featured.name)}`} fetchPriority="high"/> : <div className="ph">Aperçu à venir</div>}
                  {hasOffer && <Sticker s={{ key: festive ? 'noel' : 'promo', label: festive ? 'Offre de Noël' : 'Promotion' }} className="featured-graphic-tag" size="md" />}
                </div>
                <div className="clean-feature-caption">
                  <div><span className="clean-feature-meta">{featured.framework} · {featured.category}</span><strong>{displayProductName(featured.name)}</strong></div>
                  {hasOffer ? <ProductPrice product={featured} className="clean-feature-price" /> : <span aria-hidden="true">↗</span>}
                </div>
              </Link>
            ) : <div className="clean-feature-empty">Les prochains scripts seront disponibles ici.</div>}
            {festive && <img className="clean-hero-deco" src="/images/noel-corner-right.webp" alt="" aria-hidden="true" fetchPriority="high"/>}
          </div>
        </div>
      </section>

      <section id="scripts" className="wrap section catalog-section">
        <Catalog key={`${initialQuery}-${initialPromo}`} categories={categories} items={products.map(p => ({ category: p.category, name: displayProductName(p.name), short_desc: p.short_desc, framework: p.framework, resource: p.resource, price_cents: p.price_cents, compare_cents: p.compare_cents }))} festive={festive} initialQuery={initialQuery} initialPromo={initialPromo} dbError={dbError}>
          {products.map(p => <ProductCard key={p.id} p={p} />)}
        </Catalog>
      </section>

      <PurchaseSteps festive={festive} />

      {(stats.clients > 0 || stats.commandes > 0 || stats.telechargements > 0) && <section className="wrap metrics-section" aria-label="Statistiques de la boutique">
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
      </section>}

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
