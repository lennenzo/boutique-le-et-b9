// Stickers déco de Noël (SVG maison, contour blanc façon autocollant). Cachés sur mobile.
const W = '#FFFFFF';

export function HoHoHo() {
  return (
    <svg viewBox="0 0 150 96" width="150" height="96" aria-hidden="true">
      <path d="M14 10h122a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H58l-22 18 4-18H14a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8z" fill="#E11D48" stroke={W} strokeWidth="6" strokeLinejoin="round" />
      <text x="75" y="50" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="30" fill={W} letterSpacing="1">HO HO HO</text>
    </svg>
  );
}

export function CandyCane() {
  return (
    <svg viewBox="0 0 70 120" width="62" height="106" aria-hidden="true">
      <defs>
        <pattern id="b9rStripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill={W} /><rect width="7" height="14" fill="#E11D48" />
        </pattern>
      </defs>
      <path d="M22 112V40a18 18 0 0 1 36 0v6" fill="none" stroke={W} strokeWidth="24" strokeLinecap="round" />
      <path d="M22 112V40a18 18 0 0 1 36 0v6" fill="none" stroke="url(#b9rStripes)" strokeWidth="14" strokeLinecap="round" />
    </svg>
  );
}

export function Gift() {
  return (
    <svg viewBox="0 0 100 100" width="92" height="92" aria-hidden="true">
      <g stroke={W} strokeWidth="5" strokeLinejoin="round">
        <rect x="14" y="40" width="72" height="50" rx="6" fill="#7C3AED" />
        <rect x="8" y="28" width="84" height="18" rx="5" fill="#8B5CF6" />
      </g>
      <rect x="44" y="28" width="12" height="62" fill="#E879F9" />
      <path d="M50 28c-6-14-24-16-24-6s18 6 24 6zm0 0c6-14 24-16 24-6s-18 6-24 6z" fill="#E879F9" stroke={W} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function Star() {
  return (
    <svg viewBox="0 0 100 100" width="78" height="78" aria-hidden="true">
      <path d="M50 6l12.5 27 29.5 3.5-22 20 6 29L50 71 24 85.5l6-29-22-20L37.5 33z" fill="#FCD34D" stroke={W} strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}

export function Snowflake() {
  return (
    <svg viewBox="0 0 100 100" width="70" height="70" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="#93C5FD" stroke={W} strokeWidth="6" />
      <g stroke="#0B1E3F" strokeWidth="5" strokeLinecap="round">
        <path d="M50 22v56M26 36l48 28M26 64l48-28" />
        <path d="M43 27l7 7 7-7M43 73l7-7 7 7" fill="none" />
      </g>
    </svg>
  );
}

export function FivemReady() {
  return (
    <svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="#1E1144" stroke={W} strokeWidth="6" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="#A78BFA" strokeWidth="2" strokeDasharray="4 5" />
      <text x="60" y="56" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="24" fill={W}>FIVEM</text>
      <text x="60" y="80" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="18" fill="#E879F9">READY</text>
    </svg>
  );
}

export function MadeBy() {
  return (
    <svg viewBox="0 0 200 70" width="176" height="62" aria-hidden="true">
      <rect x="4" y="4" width="192" height="62" rx="12" fill="#FCD34D" stroke={W} strokeWidth="6" />
      <text x="100" y="31" textAnchor="middle" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="13" fill="#3A2A00" letterSpacing="2">FAIT MAIN PAR</text>
      <text x="100" y="53" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="19" fill="#3A2A00">B9R &amp; LENNENZO</text>
    </svg>
  );
}

// Positionne un sticker déco (dans un parent en position relative).
export function Deco({ children, style, r = 0, delay = 0 }) {
  return (
    <span className="deco" style={{ ...style, '--r': `${r}deg`, transform: `rotate(${r}deg)`, animation: `b9rBob 6s ease-in-out ${delay}s infinite` }}>
      {children}
    </span>
  );
}
