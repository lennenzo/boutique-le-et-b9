// Each sticker uses a dedicated illustrated backplate; its label remains real,
// selectable text so discounts and Admin selections stay data-driven.
const BACKPLATES = {
  promo: 'promo', nouveau: 'nouveau', best: 'best', populaire: 'populaire',
  exclusif: 'exclusif', noel: 'noel', limite: 'limite', maj: 'maj',
  optimise: 'optimise', majvie: 'majvie', fr: 'fr', bientot: 'bientot',
};

export default function Sticker({ s, size = 'sm', className = '', ariaLabel }) {
  const key = BACKPLATES[s.key] || 'nouveau';
  const discount = key === 'promo' && /^-\d+\s*%$/.test(s.label);
  return (
    <span
      className={`graphic-tag graphic-tag-${size}${discount ? ' graphic-tag-discount' : ''} ${className}`}
      data-tag={key}
      aria-label={ariaLabel}
      style={{ '--tag-width': `${Math.max(72, 31 + s.label.length * 5.25)}px` }}
    >
      <img className="graphic-tag-art" src={`/images/tags-v2/${key}.webp`} alt="" aria-hidden="true" />
      <span className="graphic-tag-text">{s.label}</span>
    </span>
  );
}

export function StickerStack({ list, size = 'sm', className = 'product-labels' }) {
  if (!list?.length) return null;
  return (
    <span className={className}>
      {list.map(s => <Sticker key={s.key} s={s} size={size} />)}
    </span>
  );
}
