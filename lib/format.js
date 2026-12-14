export function euros(cents) {
  return (Number(cents || 0) / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}

export function slugify(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'script';
}

// "12,50" ou "12.5" -> 1250
export function toCents(v) {
  const n = parseFloat(String(v || '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

export function siteUrl() {
  return (process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')).replace(/\/$/, '');
}

// Keep resource identifiers and stored product names intact; only typography
// on the public-facing shop is cleaned up.
export function displayProductName(name) {
  return String(name || '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
}

// Cards show a complete first sentence instead of truncating halfway through
// a sentence. The full description remains available on the script page.
export function productIntro(description) {
  const text = String(description || '').trim();
  if (!text) return '';
  return new Intl.Segmenter('fr', { granularity: 'sentence' }).segment(text)[Symbol.iterator]().next().value?.segment.trim() || text;
}
