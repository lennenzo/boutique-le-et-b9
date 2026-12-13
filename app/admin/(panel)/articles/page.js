import Link from 'next/link';
import { listProducts } from '@/lib/db';
import ProductList from '@/components/admin/ProductList';
import AdminIcon from '@/components/admin/AdminIcon';

export default async function Articles() {
  const products = await listProducts({all:true});
  return <>
    <div className="admin-head"><div><h1>Scripts</h1><p>Gère tes produits et leur visibilité dans la boutique.</p></div><Link href="/admin/articles/nouveau" className="btn btn-primary"><AdminIcon name="plus"/> Nouveau script</Link></div>
    <ProductList products={products.map(p=>({id:p.id,name:p.name,slug:p.slug,resource:p.resource,framework:p.framework,category:p.category,price_cents:p.price_cents,compare_cents:p.compare_cents,visible:p.visible,image:(p.images||[])[0]||null,has_zip:!!p.zip_url}))}/>
  </>;
}
