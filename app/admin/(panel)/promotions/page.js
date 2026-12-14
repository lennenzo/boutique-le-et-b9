import { sql, ensureSchema } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import PromoManager from '@/components/admin/PromoManager';

export default async function Promotions() {
  await requireAdmin();
  await ensureSchema();
  const [products,codes] = await Promise.all([
    sql`SELECT id,name,price_cents,compare_cents,visible FROM store_b9r_products ORDER BY position, name`,
    sql`SELECT c.*, (SELECT count(*)::int FROM store_b9r_order_items i JOIN store_b9r_orders o ON o.id=i.order_id
      WHERE i.promo_code_id=c.id AND o.status='payee') AS uses
      FROM store_b9r_promo_codes c ORDER BY c.created_at DESC`,
  ]);
  return <><div className="admin-head"><div><h1>Promotions</h1><p>Gère les offres du catalogue et les codes de réduction.</p></div></div>
    <PromoManager products={products} codes={codes.map(({created_at,updated_at,...c})=>c)}/>
  </>;
}
