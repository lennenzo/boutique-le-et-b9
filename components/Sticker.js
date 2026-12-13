const P = {
  spark: 'M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7z',
  crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',
  fire: 'M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 2-4.5 2-7 2 1.5 3 3 3 5 1-1.5 1-4 0-9z',
  gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l3 18 3-18',
  gift: 'M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3',
  refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  infinity: 'M7 8a4 4 0 1 0 0 8c3 0 7-8 10-8a4 4 0 1 1 0 8c-3 0-7-8-10-8z',
  flag: 'M5 21V4M5 4h13l-3 4 3 4H5',
  tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
};

export function StickerIcon({ name, color }) {
  return (
    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={P[name] || P.spark} />
    </svg>
  );
}

// Un sticker : contour blanc épais, ombre, légèrement penché ; il remue au survol.
export default function Sticker({ s, tilt = 0, size = 'sm' }) {
  return (
    <span className={`stk stk-${size}`} style={{ background: s.bg, color: s.fg, '--sticker-bg': s.bg, '--r': `${tilt}deg` }}>
      <StickerIcon name={s.icon} color="currentColor" />
      {s.label}
    </span>
  );
}

const TILTS = [-6, 4, -3, 7, -5];
export function StickerStack({ list, size = 'sm', className = 'stk-stack' }) {
  if (!list?.length) return null;
  return (
    <span className={className}>
      {list.map((s, i) => <Sticker key={s.key} s={s} size={size} tilt={TILTS[i % TILTS.length]} />)}
    </span>
  );
}
