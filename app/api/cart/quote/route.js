import { NextResponse } from 'next/server';
import { priceCart } from '@/lib/cart-pricing';
import { CartInputError } from '@/lib/promo-pricing.mjs';
export async function POST(req) {
  const body = await req.json().catch(() => null);
  try {
    const { lines, total, savings, hasInvalid } = await priceCart(body);
    return NextResponse.json({ lines:lines.map(({promo_code_id,...line})=>line), total, savings, hasInvalid }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (!(e instanceof CartInputError)) {
      console.error('[store_b9r] quote', e);
      return NextResponse.json({error:'Prix temporairement indisponibles.'},{status:503});
    }
    return NextResponse.json({error:e.message},{status:400});
  }
}
