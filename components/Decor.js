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
  return (
    <div className="festive-garland" aria-hidden="true">
      <div className="garland-foliage" />
      <div className="garland-wire">
        {Array.from({ length: 32 }, (_, i) => {
          const x = (i + .5) / 32 * 100;
          const y = 13 + Math.sin((x % 25) / 25 * Math.PI) * 17;
          const color = ['#fff0b3', '#ffe2a0', '#ff7878', '#fff7d8'][i % 4];
          return <i key={i} style={{ left: `${x}%`, top: `${y}px`, '--light': color, animationDelay: `${(i % 7) * -.43}s` }} />;
        })}
      </div>
    </div>
  );
}

export function SantaHat() {
  return <img className="santa-hat-photo" src="/images/noel-bonnet-realiste.webp" alt="" aria-hidden="true" width="220" height="148" />;
}

export function SantaPortrait() {
  return <div className="christmas-santa" aria-hidden="true"><img src="/images/noel-pere-realiste.webp" alt="" fetchPriority="high" width="900" height="829" /></div>;
}
