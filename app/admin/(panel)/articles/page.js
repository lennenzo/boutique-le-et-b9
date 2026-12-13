import { listProducts } from '@/lib/db';
import ProductForm from '@/components/admin/ProductForm';
import ProductList from '@/components/admin/ProductList';

export default async function Articles() {
  const products = await listProducts({ all: true });
  return (
    <>
      <div className="admin-head">
        <div><div className="eyebrow">Boutique</div><h1 className="display">Articles</h1></div>
        <a href="/" target="_blank" className="btn btn-ghost">Voir la boutique ↗</a>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <ProductForm />
        <ProductList products={products.map((p) => ({ id: p.id, name: p.name, slug: p.slug, resource: p.resource, framework: p.framework, price_cents: p.price_cents, visible: p.visible, image: (p.images || [])[0] || null, has_zip: !!p.zip_url }))} />
      </div>
    </>
  );
}
