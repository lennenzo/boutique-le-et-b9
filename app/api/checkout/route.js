import { NextResponse } from 'next/server';
import { priceCart } from '@/lib/cart-pricing';
import { displayProductName, siteUrl } from '@/lib/format';
import { CartInputError } from '@/lib/promo-pricing.mjs';
import { stripe } from '@/lib/stripe';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    let priced;
    try { priced = await priceCart(body); }
    catch (e) {
      if (!(e instanceof CartInputError)) throw e;
      return NextResponse.json({error:e.message},{status:400});
    }
    const { products, lines, total, hasInvalid } = priced;
    if (hasInvalid) return NextResponse.json({error:'Un code promo est invalide ou a été désactivé. Vérifie ton panier.'},{status:400});
    if (body.expectedTotal != null && body.expectedTotal !== total) {
      return NextResponse.json({error:'Le prix a changé. Vérifie le nouveau total avant de payer.'},{status:409});
    }
    if (total < 50) {
      return NextResponse.json({ error: 'Le paiement par carte demande un panier d’au moins 0,50 €. Ajoute un autre script pour continuer.' }, { status: 400 });
    }

    const base = siteUrl();
    const session = await stripe().checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      allow_promotion_codes: false,
      line_items: products.map((p, i) => ({
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: lines[i].final_cents,
          product_data: {
            name: displayProductName(p.name),
            metadata: { store_product_id: String(p.id), ...(lines[i].promo_code ? {store_promo_code: lines[i].promo_code, store_promo_id: String(lines[i].promo_code_id)} : {}) },
            ...(p.short_desc ? { description: p.short_desc.slice(0, 300) } : {}),
            ...((p.images || [])[0] ? { images: [(p.images || [])[0]] } : {}),
          },
        },
      })),
      metadata: { source: 'store_b9r', pricing: 'exclusive-v1' },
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
