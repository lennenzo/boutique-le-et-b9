// Pure pricing rules, shared by quote and checkout. All currency amounts are integer cents.
export const normalizeCode = (value) => typeof value === 'string' ? value.trim().toUpperCase().slice(0, 33) : '';
export const validCode = (value) => /^[A-Z0-9_-]{3,32}$/.test(value);
export const parseId = (value) => {
  const n = typeof value === 'number' || /^\d+$/.test(String(value)) ? Number(value) : NaN;
  return Number.isSafeInteger(n) && n > 0 && n <= 2147483647 ? n : null;
};
export class CartInputError extends Error {}
export function parseCart(body) {
  if (!Array.isArray(body?.ids) || body.ids.length > 50) throw new CartInputError('Panier invalide (50 scripts maximum).');
  const ids = [...new Set(body.ids.map(parseId))];
  if (ids.includes(null)) throw new CartInputError('Panier invalide.');
  if (!ids.length) throw new CartInputError('Panier vide.');
  const codes = Object.create(null);
  const input = body.codes;
  if (input != null && (typeof input !== 'object' || Array.isArray(input))) throw new CartInputError('Codes invalides.');
  for (const id of ids) {
    const v = input?.[id];
    if (v != null && typeof v !== 'string') throw new CartInputError('Un seul code est autorisé par article.');
    const code = normalizeCode(v);
    if (code) codes[id] = code;
  }
  return { ids, codes };
}
export function priceLine(product, requestedCode, coupon) {
  const current = product.price_cents;
  const regular = Math.max(current, product.compare_cents || 0);
  const line = {
    id: product.id, name: product.name, regular_cents: regular, current_cents: current,
    final_cents: current, saved_cents: regular - current, promo_code: null, promo_code_id: null,
    discount_type: current < regular ? 'offer' : null, code_status: null,
  };
  if (!requestedCode) return line;
  if (!validCode(requestedCode) || !coupon?.active || coupon.code !== requestedCode ||
      (coupon.product_id != null && coupon.product_id !== product.id)) {
    return { ...line, code_status: 'invalid' };
  }
  const discount = coupon.kind === 'percent' ? Math.round(regular * coupon.value / 100) : coupon.value;
  // A discount cannot generate a free item; keep at least 0.50 EUR (or the original price if lower).
  const discounted = Math.max(Math.min(50, regular), regular - discount);
  if (discounted >= current) return { ...line, code_status: 'better_offer' };
  return { ...line, final_cents: discounted, saved_cents: regular - discounted,
    promo_code: coupon.code, promo_code_id: coupon.id, discount_type: 'code', code_status: 'applied' };
}
