import Link from 'next/link';
import AddToCart from './AddToCart';
import { euros } from '@/lib/format';
import { productStickers } from '@/lib/stickers';
import { StickerStack } from './Sticker';

export function cartPayload(p) {
  return { id: p.id, slug: p.slug, name: p.name, price_cents: p.price_cents, image: (p.images || [])[0] || null };
}

export default function ProductCard({ p }) {
  const img = (p.images || [])[0];
  return (
    <article className="card card-hover product">
      <Link href={`/script/${p.slug}`} className="product-img" aria-label={`Voir ${p.name}`}>
        {img ? <img src={img} alt="" loading="lazy" /> : <div className="ph" style={{ height: '100%' }}>Aperçu à venir</div>}
        <span className="tag">{p.framework}</span>
        <StickerStack list={productStickers(p)} />
      </Link>
      <div className="product-body">
        <div className="product-category">{p.category} <span>·</span> v{p.version}</div>
        <h3><Link href={`/script/${p.slug}`}>{p.name}</Link></h3>
        <p>{p.short_desc}</p>
        <Link href={`/script/${p.slug}`} className="product-detail">Voir le script <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg></Link>
        <div className="product-foot">
          <span className="price">
            {euros(p.price_cents)}
            {p.compare_cents > p.price_cents ? <s>{euros(p.compare_cents)}</s> : null}
          </span>
          <AddToCart product={cartPayload(p)} />
        </div>
      </div>
    </article>
  );
}
