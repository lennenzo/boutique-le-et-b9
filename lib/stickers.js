// Stickers des scripts : choisis dans l'admin (colonne stickers), + « -X % » automatique en promo.
export const STICKERS = {
  nouveau: { label: 'Nouveau', bg: '#22D3EE', fg: '#062A33', icon: 'spark' },
  best: { label: 'Best-seller', bg: '#FCD34D', fg: '#3A2A00', icon: 'crown' },
  populaire: { label: 'Populaire', bg: '#FB7185', fg: '#3F0A14', icon: 'fire' },
  exclusif: { label: 'Exclusif', bg: '#E879F9', fg: '#3B0A3F', icon: 'gem' },
  noel: { label: 'Édition Noël', bg: '#E11D48', fg: '#FFFFFF', icon: 'gift' },
  limite: { label: 'Offre limitée', bg: '#FB923C', fg: '#3A1500', icon: 'clock' },
  maj: { label: 'Mise à jour', bg: '#86EFAC', fg: '#052E16', icon: 'refresh' },
  optimise: { label: '0.00 ms', bg: '#A78BFA', fg: '#1E1144', icon: 'bolt' },
  majvie: { label: 'MAJ à vie', bg: '#93C5FD', fg: '#0B1E3F', icon: 'infinity' },
  fr: { label: '100 % FR', bg: '#FFFFFF', fg: '#1E1144', icon: 'flag' },
  bientot: { label: 'Bientôt', bg: '#334155', fg: '#FFFFFF', icon: 'clock' },
};

export const STICKER_KEYS = Object.keys(STICKERS);

export function productStickers(p) {
  const list = [];
  if (p.compare_cents > p.price_cents && p.price_cents > 0) {
    const pct = Math.min(99, Math.round((1 - p.price_cents / p.compare_cents) * 100));
    if (pct > 0) list.push({ key: 'promo', label: `-${pct} %`, bg: '#E11D48', fg: '#FFFFFF', icon: 'tag' });
  }
  for (const k of Array.isArray(p.stickers) ? p.stickers : []) if (STICKERS[k]) list.push({ key: k, ...STICKERS[k] });
  return list;
}
