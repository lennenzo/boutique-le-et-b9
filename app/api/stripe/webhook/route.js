import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { recordPaidSession } from '@/lib/orders';
import { sql, ensureSchema } from '@/lib/db';

// Stripe > Développeurs > Webhooks : https://ton-site/api/stripe/webhook
// Événements : checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded
export async function POST(req) {
  const sig = req.headers.get('stripe-signature');
  const raw = await req.text();
  let event;
  try {
    event = stripe().webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    return NextResponse.json({ error: `Signature invalide : ${e.message}` }, { status: 400 });
  }
  try {
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      await recordPaidSession(event.data.object);
    } else if (event.type === 'charge.refunded') {
      const charge = event.data.object;
      if (charge.payment_intent) {
        const list = await stripe().checkout.sessions.list({ payment_intent: charge.payment_intent, limit: 1 });
        const s = list.data[0];
        if (s) {
          await ensureSchema();
          const [o] = await sql`UPDATE store_b9r_orders SET status = 'remboursee' WHERE stripe_session = ${s.id} RETURNING id`;
          // Remboursé = les scripts de la commande ne démarrent plus.
          if (o) await sql`UPDATE store_b9r_licences SET status = 'bloquee', note = 'Remboursement Stripe' WHERE order_id = ${o.id}`;
        }
      }
    }
  } catch (e) {
    console.error('[store_b9r] webhook :', e);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
