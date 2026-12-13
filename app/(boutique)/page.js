import { listProducts, getPublicStats, getSetting } from '@/lib/db';
import { Deco, HoHoHo, CandyCane, Gift, Star, Snowflake, FivemReady, MadeBy } from '@/components/DecoStickers';
import ProductCard from '@/components/ProductCard';
import Catalog from '@/components/Catalog';

export const dynamic = 'force-dynamic';

const Check = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);

export default async function Home() {
  let products = [];
  let stats = { scripts: 0, clients: 0, commandes: 0, telechargements: 0 };
  let dbError = false;
  let deco = true;
  try {
    [products, stats, deco] = await Promise.all([listProducts(), getPublicStats(), getSetting('deco_stickers', true)]);
  } catch (e) {
    console.error('[store_b9r] base de données indisponible :', e.message);
    dbError = true;
  }
  const imgs = products.flatMap((p) => (p.images || []).slice(0, 1)).slice(0, 3);
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const discord = process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/m9pXzKJ8Br';

  return (
    <>
      <section className="wrap hero">
        {deco ? (
          <>
            <Deco style={{ left: '34%', top: 26 }} r={8}><HoHoHo /></Deco>
            <Deco style={{ left: -46, bottom: 90 }} r={-14} delay={1.2}><CandyCane /></Deco>
            <Deco style={{ right: 6, bottom: 24 }} r={12} delay={0.6}><Star /></Deco>
            <Deco style={{ left: '40%', bottom: 18 }} r={-6} delay={2}><MadeBy /></Deco>
          </>
        ) : null}
        <div className="reveal" style={{ flex: '1 1 500px', minWidth: 0 }}>
          <div className="chip"><b>NOËL</b>Offres de fin d’année sur la boutique</div>
          <h1 className="display">Scripts FiveM<br /><span className="grad-text">prêts à l’emploi</span></h1>
          <p className="muted" style={{ fontSize: 18, lineHeight: 1.65, margin: '0 0 32px', maxWidth: 480 }}>
            Faits et testés sur nos propres serveurs par B9R &amp; Lennenzo. Tu paies, tu télécharges, tu ensure.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a href="#scripts" className="btn btn-primary btn-round">Voir les scripts <span className="ico">→</span></a>
            <a href="/compte" className="btn btn-ghost btn-round">Mes achats <span className="ico">→</span></a>
          </div>
          <div className="checks">
            <span><Check />Paiement sécurisé</span>
            <span><Check />Accès immédiat</span>
            <span><Check />Config en français</span>
          </div>
        </div>
        <div className="reveal" style={{ flex: '1 1 460px', minWidth: 0, display: 'flex', justifyContent: 'center', animationDelay: '.15s' }}>
          <div className="showcase">
            <div className="ring" aria-hidden="true" />
            <div className="ring" aria-hidden="true" style={{ border: 0 }}><div className="ring-spin"><i /></div></div>
            <div className="show-main">
              {imgs[0] ? <img src={imgs[0]} alt="Aperçu d’un script en jeu" /> : <div className="ph">Tes aperçus s’afficheront ici</div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 6px 4px', fontSize: 13 }}>
                <span style={{ fontWeight: 800, color: '#fff' }}>Aperçu en jeu</span>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#86EFAC', fontWeight: 700 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ADE80' }} />Testé sur nos serveurs
                </span>
              </div>
            </div>
            {imgs[1] ? <img src={imgs[1]} alt="" className="show-small" style={{ right: '-2%', top: 0, animation: 'b9rFloat 6s ease-in-out 1s infinite' }} /> : null}
            {imgs[2] ? <img src={imgs[2]} alt="" className="show-small" style={{ left: 0, bottom: '-3%', animation: 'b9rFloat 6.5s ease-in-out 2s infinite' }} /> : null}
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingBottom: 72 }}>
        <div className="stats">
          {[
            ['◎', stats.clients, 'Clients'],
            ['↓', stats.telechargements, 'Téléchargements'],
            ['✓', stats.commandes, 'Commandes'],
            ['{ }', stats.scripts, 'Scripts en ligne'],
          ].map(([ico, v, l]) => (
            <div key={l} className="card card-hover stat">
              <div className="stat-ico">{ico}</div>
              <div><div className="stat-val">{Number(v || 0).toLocaleString('fr-FR')}</div><div className="stat-lbl">{l}</div></div>
            </div>
          ))}
        </div>
      </section>

      <section id="scripts" className="wrap section">
        {deco ? (
          <>
            <Deco style={{ right: -24, top: -36 }} r={10} delay={0.8}><FivemReady /></Deco>
            <Deco style={{ left: '46%', top: -6 }} r={-12} delay={1.6}><Gift /></Deco>
          </>
        ) : null}
        {products.length ? (
          <Catalog categories={categories} cats={products.map((p) => p.category)}>
            {products.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </Catalog>
        ) : (
          <>
            <div className="section-head"><div><div className="eyebrow">Le catalogue</div><h2 className="display">Nos scripts</h2></div></div>
            <div className="empty">
              <div className="display" style={{ fontSize: 26 }}>{dbError ? 'Boutique en maintenance' : 'Les scripts arrivent'}</div>
              <p style={{ margin: '8px 0 0' }}>{dbError ? 'Reviens dans quelques minutes.' : 'Ajoute ton premier script depuis l’admin pour le voir ici.'}</p>
            </div>
          </>
        )}
      </section>

      <section id="etapes" className="wrap section">
        {deco ? <Deco style={{ right: 40, top: -10 }} r={14} delay={1}><Snowflake /></Deco> : null}
        <div className="eyebrow">Comment ça marche</div>
        <h2 className="display" style={{ fontSize: 52, margin: '8px 0 28px' }}>Trois étapes</h2>
        <div className="steps">
          {[
            ['01', 'Choisis ton script', 'Aperçus, framework et version sur chaque fiche.'],
            ['02', 'Paie par carte', 'Paiement sécurisé par Stripe, directement sur le site.'],
            ['03', 'Télécharge et ensure', 'Ton lien de téléchargement s’affiche tout de suite, mises à jour comprises.'],
          ].map(([n, t, d]) => (
            <div key={n} className="card card-hover step">
              <div className="n grad-text">{n}</div>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {discord ? (
        <section className="wrap section" style={{ paddingBottom: 72 }}>
          <div className="cta">
            <div>
              <h2 className="display" style={{ fontSize: 40, margin: 0 }}>Une question avant d’acheter ?</h2>
              <p style={{ margin: '8px 0 0', color: '#EDE9FE', fontSize: 16 }}>On répond nous-mêmes sur le Discord.</p>
            </div>
            <a href={discord} className="btn btn-white" target="_blank" rel="noreferrer">Rejoindre le Discord</a>
          </div>
        </section>
      ) : null}
    </>
  );
}
