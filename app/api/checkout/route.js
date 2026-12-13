import { NextResponse } from 'next/server';
import { sql, ensureSchema } from '@/lib/db';
import { stripe } from '@/lib/stripe';
import { siteUrl } from '@/lib/format';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const ids = [...new Set((body.ids || []).map((x) => parseInt(x, 10)).filter(Number.isInteger))].slice(0, 50);
    if (!ids.length) return NextResponse.json({ error: 'Panier vide' }, { status: 400 });

    await ensureSchema();
    // Les prix viennent TOUJOURS de la base, jamais du navigateur.
    const products = await sql`SELECT id, name, short_desc, price_cents, images FROM store_b9r_products
                               WHERE id IN ${sql(ids)} AND visible = TRUE AND price_cents > 0`;
    if (!products.length) return NextResponse.json({ error: 'Ces scripts ne sont plus disponibles' }, { status: 400 });

    const total = products.reduce((t, p) => t + p.price_cents, 0);
    if (total < 50) {
      return NextResponse.json({ error: 'Le paiement par carte demande un panier d’au moins 0,50 €. Ajoute un autre script pour continuer.' }, { status: 400 });
    }

    const base = siteUrl();
    const session = await stripe().checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      allow_promotion_codes: true,
      line_items: products.map((p) => ({
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: p.price_cents,
          product_data: {
            name: p.name,
            ...(p.short_desc ? { description: p.short_desc.slice(0, 300) } : {}),
            ...((p.images || [])[0] ? { images: [(p.images || [])[0]] } : {}),
          },
        },
      })),
      metadata: { products: products.map((p) => p.id).join(','), source: 'store_b9r' },
      success_url: `${base}/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/panier`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('[store_b9r] checkout :', e);
    if (e?.type === 'StripeInvalidRequestError' && /amount/i.test(e.message || '')) {
      return NextResponse.json({ error: 'Montant refusé par Stripe (minimum 0,50 € par paiement).' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Le paiement est momentanément indisponible.' }, { status: 500 });
  }
}
