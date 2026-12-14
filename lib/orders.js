import crypto from 'node:crypto';
import { sql, ensureSchema } from './db';
import { stripe } from './stripe';
import { announceSale } from './discord';
import { createLicence } from './licences';

// Enregistre une commande Stripe payée. Idempotent : appelé par le webhook ET par la page /merci.
export async function recordPaidSession(sessionOrId) {
  await ensureSchema();
  const session =
    typeof sessionOrId === 'string' ? await stripe().checkout.sessions.retrieve(sessionOrId) : sessionOrId;
  if (!session || session.payment_status !== 'paid') return null;

  const [existing] = await sql`SELECT * FROM store_b9r_orders WHERE stripe_session = ${session.id}`;
  if (existing) return existing;

  const ids = String(session.metadata?.products || '')
    .split(',')
    .map((x) => parseInt(x, 10))
    .filter((x) => Number.isInteger(x));
  const products = ids.length
    ? await sql`SELECT id, name, price_cents FROM store_b9r_products WHERE id IN ${sql(ids)}`
    : [];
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
      const [item] = await tx`INSERT INTO store_b9r_order_items (order_id, product_id, name, price_cents)
               VALUES (${order.id}, ${p.id}, ${p.name}, ${p.price_cents}) RETURNING id`;
      await createLicence(tx, { orderId: order.id, itemId: item.id, productId: p.id, productName: p.name, email });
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
    SELECT i.*, p.slug, p.resource, p.version, p.zip_url, p.zip_name, p.images,
      l.key AS licence_key, l.status AS licence_status, l.ip AS licence_ip, l.last_check AS licence_last_check
    FROM store_b9r_order_items i LEFT JOIN store_b9r_products p ON p.id = i.product_id
    LEFT JOIN LATERAL (SELECT * FROM store_b9r_licences WHERE item_id = i.id ORDER BY id LIMIT 1) l ON TRUE
    WHERE i.order_id = ${order.id} ORDER BY i.id`;
  return { ...order, items };
}
