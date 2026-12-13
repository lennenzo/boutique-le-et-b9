import Link from 'next/link';
import AddToCart from './AddToCart';
import { productStickers } from '@/lib/stickers';
import { StickerStack } from './Sticker';
import ProductPrice from './ProductPrice';

export function cartPayload(p) {
  return { id: p.id, slug: p.slug, name: p.name, price_cents: p.price_cents, image: (p.images || [])[0] || null };
}

export default function ProductCard({ p }) {
  const img = (p.images || [])[0];
  const href = `/script/${p.slug}`;
  const labels = productStickers(p).filter(s => s.key !== 'promo');
  return (
    <article className="card card-hover product">
      <Link href={href} className="product-img" aria-label={`Voir ${p.name}`}>
        {img ? <img src={img} alt={`Aperçu en jeu de ${p.name}`} loading="lazy" /> : <div className="ph" style={{ height: '100%' }}>Aperçu à venir</div>}
      </Link>
      <div className="product-body">
        <div className="product-meta">
          <span className="product-framework">{p.framework}</span>
          <span>{p.category} <span aria-hidden="true">·</span> v{p.version}</span>
        </div>
        <h3><Link href={href}>{p.name}</Link></h3>
        <p className="product-description">{p.short_desc}</p>
        <StickerStack list={labels} className="product-labels" />
        <div className="product-foot">
          <ProductPrice product={p} />
          <div className="product-actions">
            <Link href={href} className="btn btn-ghost product-details-button">Détails <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg></Link>
            <AddToCart product={cartPayload(p)} withIcon />
          </div>
        </div>
      </div>
    </article>
  );
}
