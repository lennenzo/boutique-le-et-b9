// Décor de Noël : neige, stalactites, guirlande (rendu serveur, valeurs fixes = pas de décalage d'hydratation)
function rnd(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function Snow({ count = 22 }) {
  const r = rnd(42);
  const flakes = Array.from({ length: count }, (_, i) => {
    const size = [2, 3, 3, 4, 5][Math.floor(r() * 5)];
    const dur = 12 + r() * 10;
    return (
      <span
        key={i}
        style={{
          left: `${(r() * 100).toFixed(1)}%`,
          width: size,
          height: size,
          opacity: (0.3 + r() * 0.5).toFixed(2),
          animation: `${r() > 0.5 ? 'b9rSnowA' : 'b9rSnowB'} ${dur.toFixed(1)}s linear ${(-r() * 22).toFixed(1)}s infinite`,
        }}
      />
    );
  });
  return (
    <div className="snow" aria-hidden="true">
      {flakes}
    </div>
  );
}

export function Icicles() {
  const pattern = [[20, 14], [14, 7], [18, 20], [12, 6], [16, 11], [22, 16], [12, 8]];
  const pts = ['0,0'];
  let x = 0;
  let i = 0;
  while (x < 1440) {
    const [w, h] = pattern[i++ % pattern.length];
    pts.push(`${Math.round(x + w / 2)},${h}`);
    x += w;
    pts.push(`${Math.min(x, 1440)},0`);
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 20" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 16 }}>
      <polygon points={`${pts.join(' ')} 1440,0`} fill="#EDE9FE" opacity="0.92" />
    </svg>
  );
}

export function Garland() {
  const cols = ['#FB7185', '#FCD34D', '#86EFAC', '#93C5FD'];
  const seg = 1440 / 4;
  const paths = [];
  const bulbs = [];
  let k = 0;
  for (let s = 0; s < 4; s++) {
    const x0 = s * seg;
    const x1 = x0 + seg;
    const cx = x0 + seg / 2;
    paths.push(`M${x0},2 Q${cx},34 ${x1},2`);
    for (let j = 1; j < 6; j++) {
      const t = j / 6;
      const bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const by = (1 - t) ** 2 * 2 + 2 * (1 - t) * t * 34 + t * t * 2;
      const c = cols[k % 4];
      bulbs.push(
        <ellipse key={k} cx={Math.round(bx)} cy={Math.round(by + 5)} rx="3.2" ry="4.6" fill={c}
          style={{ animation: `b9rBlink 2.4s ease-in-out ${((k % 3) * 0.6).toFixed(1)}s infinite` }} />
      );
      k++;
    }
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 30" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 26, marginTop: -2 }}>
      <path d={paths.join(' ')} stroke="#3A2E66" strokeWidth="1.5" fill="none" />
      {bulbs}
    </svg>
  );
}

export function SantaHat({ width = 30, height = 24 }) {
  return (
    <svg aria-hidden="true" width={width} height={height} viewBox="0 0 34 28">
      <path d="M3 22 C 8 6, 22 0, 30 12 L 24 14 C 20 9, 14 10, 10 22 Z" fill="#E11D48" />
      <rect x="1" y="19" width="16" height="7" rx="3.5" fill="#FFFFFF" />
      <circle cx="30" cy="13" r="4" fill="#FFFFFF" />
    </svg>
  );
}
