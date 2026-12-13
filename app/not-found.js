import Link from 'next/link';
export default function NotFound() {
  return (
    <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
      <div className="display" style={{ fontSize: 80 }}>404</div>
      <p className="muted">Cette page n’existe pas (ou plus).</p>
      <Link href="/" className="btn btn-primary">Retour à la boutique</Link>
    </div>
  );
}
