import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql, ensureSchema } from '@/lib/db';
import ProductForm from '@/components/admin/ProductForm';

export default async function Modifier({ params }) {
  const { id } = await params;
  await ensureSchema();
  const [p] = await sql`SELECT * FROM store_b9r_products WHERE id = ${parseInt(id, 10) || 0}`;
  if (!p) notFound();
  return (
    <>
      <div className="admin-head">
        <div><Link href="/admin/articles" className="muted" style={{ fontWeight: 700 }}>← Articles</Link><h1 className="display">Modifier</h1></div>
      </div>
      <div style={{ maxWidth: 760 }}>
        <ProductForm product={{ ...p, images: p.images || [] }} />
      </div>
    </>
  );
}
