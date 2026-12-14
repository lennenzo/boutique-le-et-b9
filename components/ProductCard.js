import Link from 'next/link';
import AddToCart from './AddToCart';
import ProductPrice from './ProductPrice';
import Sticker, { StickerStack } from './Sticker';
import { productStickers } from '@/lib/stickers';
import { displayProductName, productIntro } from '@/lib/format';

export function cartPayload(p) {
  return { id: p.id, slug: p.slug, name: displayProductName(p.name), price_cents: p.price_cents, image: (p.images || [])[0] || null };
}

export default function ProductCard({ p }) {
  const img = (p.images || [])[0];
  const href = `/script/${p.slug}`;
  const name = displayProductName(p.name);
  const stickers = productStickers(p);
  const promo = stickers.find(s => s.key === 'promo');
  const labels = stickers.filter(s => s.key !== 'promo');
  const intro = productIntro(p.short_desc);
  return (
    <article className="card card-hover product">
      <Link href={href} className="product-img" aria-label={`Voir ${name}${promo ? ` — réduction de ${promo.label.slice(1)}` : ''}`}>
        {img ? <img src={img} alt={`Aperçu en jeu de ${name}`} loading="lazy" /> : <div className="ph" style={{ height: '100%' }}>Aperçu à venir</div>}
        {promo && <Sticker s={promo} className="card-sale-coupon" ariaLabel={`Réduction de ${promo.label.slice(1)}`} />}
      </Link>
      <div className="product-body">
        <div className="product-title-group">
          <h3><Link href={href}>{name}</Link></h3>
          <div className="product-meta">
            <span className="product-framework">{p.framework}</span>
            <span>{p.category} <span aria-hidden="true">·</span> v{p.version}</span>
          </div>
        </div>
        <StickerStack list={labels} className="product-labels product-card-tags" />
        {intro && <p className="product-description">{intro}</p>}
        <div className="product-foot">
          <ProductPrice product={p} showPromo={false} />
          <div className="product-actions">
            <Link href={href} className="btn btn-ghost product-details-button">Détails <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg></Link>
            <AddToCart product={cartPayload(p)} withIcon />
          </div>
        </div>
      </div>
    </article>
  );
}
