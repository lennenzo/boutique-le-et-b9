// Stable positions on every server render. All motion is CSS-only.
export default function AmbientBackground({ festive = false }) {
  const points = Array.from({ length: 24 }, (_, index) => ({
    x: (index * 43 + 11) % 97,
    y: (index * 37 + 7) % 96,
    duration: 12 + (index * 7) % 13,
    delay: -((index * 11) % 22),
    drift: index % 2 === 0 ? 44 : -32,
    size: index % 5 === 0 ? 3 : 2,
  }));

  return (
    <div className={`store-atmosphere${festive ? ' store-atmosphere-festive' : ''}`} aria-hidden="true">
      <div className="ambient-glow ambient-glow-top" />
      <div className="ambient-glow ambient-glow-mid" />
      <div className="ambient-glow ambient-glow-bottom" />
      <div className="ambient-particles">
        {points.map((point, index) => (
          <i key={index} className={index % 5 === 0 ? 'ambient-spark' : 'ambient-dust'} style={{
            '--x': `${point.x}%`,
            '--y': `${point.y}%`,
            '--duration': `${point.duration}s`,
            '--delay': `${point.delay}s`,
            '--drift': `${point.drift}px`,
            '--size': `${point.size}px`,
          }} />
        ))}
      </div>
    </div>
  );
}
