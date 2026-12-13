'use client';

export default function Erreur({ error, reset }) {
  return (
    <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
      <div className="display" style={{ fontSize: 56 }}>Oups</div>
      <p className="muted" style={{ maxWidth: 520, lineHeight: 1.6 }}>
        Une erreur serveur est survenue. Si tu es l’admin : regarde Vercel &gt; Logs, et vérifie les variables
        (DATABASE_URL, ADMIN_USERS, ADMIN_SECRET, STRIPE_SECRET_KEY…) puis Redeploy.
      </p>
      {error?.digest ? <code className="muted" style={{ fontSize: 12 }}>Code : {error.digest}</code> : null}
      <button type="button" className="btn btn-primary" onClick={() => reset()}>Réessayer</button>
    </div>
  );
}
