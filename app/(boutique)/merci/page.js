import { redirect } from 'next/navigation';
import { recordPaidSession } from '@/lib/orders';
import ClearCart from '@/components/ClearCart';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Merci' };

export default async function Merci({ searchParams }) {
  const { session_id } = await searchParams;
  let order = null;
  if (session_id && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    order = await recordPaidSession(session_id).catch((e) => {
      console.error('[store_b9r] merci :', e.message);
      return null;
    });
  }
  if (order) redirect(`/commande/${order.token}?nouvelle=1`);
  return (
    <section className="wrap section" style={{ paddingTop: 64, maxWidth: 760, textAlign: 'center' }}>
      <ClearCart />
      <h1 className="display" style={{ fontSize: 48, margin: '0 0 12px' }}>Paiement en cours de validation</h1>
      <p className="muted">Ton paiement n’est pas encore confirmé. Recharge cette page dans quelques secondes. Si ça dure, contacte-nous sur Discord avec l’e-mail utilisé.</p>
    </section>
  );
}
