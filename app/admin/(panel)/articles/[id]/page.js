import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql, ensureSchema } from '@/lib/db';
import ProductForm from '@/components/admin/ProductForm';
import AdminIcon from '@/components/admin/AdminIcon';

export default async function Modifier({params}) {
  const {id}=await params;
  await ensureSchema();
  const [p]=await sql`SELECT * FROM store_b9r_products WHERE id = ${parseInt(id,10)||0}`;
  if(!p) notFound();
  return <>
    <Link className="admin-back" href="/admin/articles"><AdminIcon name="left" size={16}/> Tous les scripts</Link>
    <div className="admin-head"><div><h1>{p.name}</h1><p>Modifier les informations de ce script.</p></div>{p.visible && <Link href={`/script/${p.slug}`} target="_blank" className="btn btn-ghost"><AdminIcon name="external"/> Voir la fiche</Link>}</div>
    <ProductForm product={{...p,images:p.images||[]}}/>
  </>;
}
