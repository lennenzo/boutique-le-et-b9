import { NextResponse } from 'next/server';
import { sql, ensureSchema } from '@/lib/db';

export async function GET(req, { params }) {
  const { token, item } = await params;
  await ensureSchema();
  const [row] = await sql`
    SELECT i.id, p.zip_url FROM store_b9r_order_items i
    JOIN store_b9r_orders o ON o.id = i.order_id
    LEFT JOIN store_b9r_products p ON p.id = i.product_id
    WHERE o.token = ${String(token)} AND i.id = ${parseInt(item, 10) || 0} AND o.status = 'payee'`;
  if (!row || !row.zip_url) return NextResponse.json({ error: 'Téléchargement introuvable' }, { status: 404 });
  await sql`UPDATE store_b9r_order_items SET downloads = downloads + 1 WHERE id = ${row.id}`;
  const url = new URL(row.zip_url);
  url.searchParams.set('download', '1'); // Vercel Blob : force le téléchargement
  return NextResponse.redirect(url.toString(), 302);
}
