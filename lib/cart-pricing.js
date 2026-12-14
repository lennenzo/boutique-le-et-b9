import { sql, ensureSchema } from './db';
import { parseCart, priceLine, validCode, CartInputError } from './promo-pricing.mjs';

export async function priceCart(body) {
  const { ids, codes } = parseCart(body);
  await ensureSchema();
  const products = await sql`SELECT id, name, short_desc, price_cents, compare_cents, images
    FROM store_b9r_products WHERE id IN ${sql(ids)} AND visible = TRUE AND price_cents > 0`;
  const byId = new Map(products.map(p => [p.id, p]));
  if (products.length !== ids.length) throw new CartInputError('Un script du panier n’est plus disponible. Retire-le pour continuer.');
  const requested = [...new Set(Object.values(codes).filter(validCode))];
  const coupons = requested.length ? await sql`SELECT id, code, kind, value, product_id, active FROM store_b9r_promo_codes
    WHERE code IN ${sql(requested)} AND active = TRUE` : [];
  const byCode = new Map(coupons.map(c => [c.code,c]));
  const rows = ids.map(id => byId.get(id));
  const lines = rows.map(p => priceLine(p, codes[p.id], byCode.get(codes[p.id])));
  return { products: rows, lines, total: lines.reduce((s,l)=>s+l.final_cents,0),
    savings: lines.reduce((s,l)=>s+l.saved_cents,0), hasInvalid: lines.some(l=>l.code_status === 'invalid') };
}
