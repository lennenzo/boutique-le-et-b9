import crypto from 'node:crypto';
import { sql, ensureSchema } from './db';
import { stripe } from './stripe';
import { announceSale } from './discord';

// Enregistre une commande Stripe payée. Idempotent : appelé par le webhook ET par la page /merci.
export async function recordPaidSession(sessionOrId) {
  await ensureSchema();
  const session =
    typeof sessionOrId === 'string' ? await stripe().checkout.sessions.retrieve(sessionOrId) : sessionOrId;
  if (!session || session.payment_status !== 'paid') return null;

  const [existing] = await sql`SELECT * FROM store_b9r_orders WHERE stripe_session = ${session.id}`;
  if (existing) return existing;

  let products;
  if (session.metadata?.pricing === 'exclusive-v1') {
    // Read the actual charged line amounts, not mutable catalogue prices.
    const charged = await stripe().checkout.sessions.listLineItems(session.id, {limit:100, expand:['data.price.product']});
    if (charged.has_more || !charged.data.length) throw new Error('Invalid checkout lines');
    const lines = charged.data.map(l => {
      const product = l.price?.product;
      const meta = product && typeof product === 'object' && !product.deleted ? product.metadata : null;
      const id = Number(meta?.store_product_id);
      if (!Number.isInteger(id) || id <= 0 || id > 2147483647 || l.quantity !== 1 || !Number.isInteger(l.amount_total)) {
        throw new Error('Invalid purchased product');
      }
      return {id, name:l.description || product.name || 'Script', price_cents:l.amount_total, promo_code: meta.store_promo_code || null, promo_code_id: Number(meta.store_promo_id) || null};
    });
    if (lines.reduce((s,l)=>s+l.price_cents,0) !== session.amount_total) throw new Error('Checkout totals do not match');
    const ids = lines.map(l=>l.id);
    const existingProducts = await sql`SELECT id FROM store_b9r_products WHERE id IN ${sql(ids)}`;
    const available = new Set(existingProducts.map(p=>p.id));
    products = lines.map(l=>({...l,id:available.has(l.id) ? l.id : null}));
  } else {
    // Previously created Stripe sessions can still complete as before.
    const ids = String(session.metadata?.products || '').split(',').map(x=>parseInt(x,10)).filter(Number.isInteger);
    products = ids.length ? await sql`SELECT id, name, price_cents FROM store_b9r_products WHERE id IN ${sql(ids)}` : [];
  }
  const token = crypto.randomBytes(18).toString('base64url');
  const email = session.customer_details?.email || session.customer_email || null;

  let isNew = false;
  const result = await sql.begin(async (tx) => {
    const [order] = await tx`
      INSERT INTO store_b9r_orders (stripe_session, token, email, amount_cents, currency, status)
      VALUES (${session.id}, ${token}, ${email}, ${session.amount_total || 0}, ${session.currency || 'eur'}, 'payee')
      ON CONFLICT (stripe_session) DO NOTHING
      RETURNING *`;
    if (!order) {
      const [o] = await tx`SELECT * FROM store_b9r_orders WHERE stripe_session = ${session.id}`;
      return o;
    }
    for (const p of products) {
      await tx`INSERT INTO store_b9r_order_items (order_id, product_id, name, price_cents, promo_code, promo_code_id)
               VALUES (${order.id}, ${p.id}, ${p.name}, ${p.price_cents}, ${p.promo_code || null}, ${p.promo_code_id || null})`;
    }
    isNew = true;
    return order;
  });
  if (isNew) await announceSale(result, products);
  return result;
}

export async function getOrderByToken(token) {
  await ensureSchema();
  const [order] = await sql`SELECT * FROM store_b9r_orders WHERE token = ${String(token || '')}`;
  if (!order) return null;
  const items = await sql`
    SELECT i.*, p.slug, p.version, p.zip_url, p.zip_name, p.images
    FROM store_b9r_order_items i LEFT JOIN store_b9r_products p ON p.id = i.product_id
    WHERE i.order_id = ${order.id} ORDER BY i.id`;
  return { ...order, items };
}
