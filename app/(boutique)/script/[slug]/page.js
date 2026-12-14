import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductBySlug } from '@/lib/db';
import ProductPrice from '@/components/ProductPrice';
import AddToCart from '@/components/AddToCart';
import { cartPayload } from '@/components/ProductCard';
import { productStickers } from '@/lib/stickers';
import { displayProductName } from '@/lib/format';
import { StickerStack } from '@/components/Sticker';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug).catch(() => null);
  return p ? { title: displayProductName(p.name), description: p.short_desc } : {};
}

export default async function ScriptPage({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const images = p.images || [];
  return (
    <section className="wrap section" style={{ paddingTop: 48 }}>
      <Link href="/#scripts" className="muted" style={{ fontWeight: 700, fontSize: 14 }}>← Tous les scripts</Link>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, marginTop: 24, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 560px', minWidth: 0, display: 'grid', gap: 14 }}>
          {images.length ? (
            images.map((src, i) => (
              <img key={src} src={src} alt={i === 0 ? `Aperçu de ${displayProductName(p.name)}` : ''} style={{ width: '100%', borderRadius: 18, border: '1px solid var(--line)' }} />
            ))
          ) : (
            <div className="ph" style={{ aspectRatio: '16/9', borderRadius: 18 }}>Aperçu à venir</div>
          )}
        </div>
        <aside className="card script-purchase">
          <StickerStack list={productStickers(p).filter(s => s.key !== "promo")} size="md" className="product-labels detail-labels" />
          <div className="eyebrow">{p.category}</div>
          <h1 className="display script-title">{displayProductName(p.name)}</h1>
          <p className="muted" style={{ lineHeight: 1.6, margin: '0 0 20px' }}>{p.short_desc}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            <span className="badge">{p.framework}</span>
            <span className="badge">v{p.version}</span>
            {p.resource ? <span className="badge">{p.resource}</span> : null}
          </div>
          <ProductPrice product={p} className="detail-price" />
          <AddToCart product={cartPayload(p)} withIcon />
          <ul className="muted" style={{ margin: '22px 0 0', paddingLeft: 18, lineHeight: 1.9, fontSize: 14 }}>
            <li>Téléchargement immédiat après paiement</li>
            <li>Mises à jour incluses</li>
            <li>Support sur Discord</li>
          </ul>
        </aside>
      </div>
      {p.description ? (
        <div className="card" style={{ padding: 28, marginTop: 28 }}>
          <h2 className="display" style={{ fontSize: 28, margin: '0 0 12px' }}>Description</h2>
          <div className="muted" style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>{p.description}</div>
        </div>
      ) : null}
    </section>
  );
}
