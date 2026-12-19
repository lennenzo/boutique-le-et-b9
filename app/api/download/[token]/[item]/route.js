import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { put, head } from '@vercel/blob';
import { sql, ensureSchema } from '@/lib/db';
import { addLicenceToZip } from '@/lib/licence-lua';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

// Au-delà, Vercel refuse la réponse d'une fonction (4,5 Mo) : on passe par un fichier Blob.
const MAX_DIRECT = 4 * 1024 * 1024;

function original(zipUrl) {
  const url = new URL(zipUrl);
  url.searchParams.set('download', '1'); // Vercel Blob : force le téléchargement
  return NextResponse.redirect(url.toString(), 302);
}

export async function GET(req, { params }) {
  const { token, item } = await params;
  await ensureSchema();
  const [row] = await sql`
    SELECT i.id, p.zip_url, p.resource, p.slug,
           (SELECT l.key FROM store_b9r_licences l WHERE l.item_id = i.id AND l.status = 'active' ORDER BY l.id LIMIT 1) AS licence_key
    FROM store_b9r_order_items i
    JOIN store_b9r_orders o ON o.id = i.order_id
    LEFT JOIN store_b9r_products p ON p.id = i.product_id
    WHERE o.token = ${String(token)} AND i.id = ${parseInt(item, 10) || 0} AND o.status = 'payee'`;
  if (!row || !row.zip_url) return NextResponse.json({ error: 'Téléchargement introuvable' }, { status: 404 });
  await sql`UPDATE store_b9r_order_items SET downloads = downloads + 1 WHERE id = ${row.id}`;

  // Pas de clé (licence bloquée…) : zip d'origine, le script refusera de démarrer sans clé valide.
  if (!row.licence_key) return original(row.zip_url);

  const product = (row.resource || row.slug || '').trim();
  const name = (product || 'script').replace(/[^A-Za-z0-9_.\-]/g, '_') + '.zip';
  try {
    // Même zip + même clé = même fichier : on le réutilise s'il est déjà prêt.
    const id = crypto.createHash('sha256').update(`${row.zip_url}|${row.licence_key}|${product}|v1`).digest('hex').slice(0, 40);
    const cached = `telechargements/${id}/${name}`;

    let blob = null;
    try { blob = await head(cached); } catch {}
    if (blob) return original(blob.url);

    const res = await fetch(row.zip_url, { cache: 'no-store' });
    if (!res.ok) throw new Error('zip introuvable (' + res.status + ')');
    const src = Buffer.from(await res.arrayBuffer());
    const out = addLicenceToZip(src, { product, key: row.licence_key });
    if (!out) return original(row.zip_url); // pas un script FiveM : rien à ajouter

    if (out.length <= MAX_DIRECT) {
      return new NextResponse(out, {
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${name}"`,
          'Content-Length': String(out.length),
          'Cache-Control': 'private, no-store',
        },
      });
    }
    blob = await put(cached, out, {
      access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/zip',
    });
    return original(blob.url);
  } catch (e) {
    console.error('download licence', e);
    return original(row.zip_url);
  }
}
