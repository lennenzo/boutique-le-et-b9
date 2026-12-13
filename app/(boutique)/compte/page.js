import { redirect } from 'next/navigation';

export const metadata = { title: 'Mes achats' };

async function retrouver(formData) {
  'use server';
  const code = String(formData.get('code') || '').trim();
  const m = code.match(/([A-Za-z0-9_-]{20,})\/?$/); // accepte le code ou le lien complet
  if (m) redirect(`/commande/${m[1]}`);
  redirect('/compte?erreur=1');
}

export default async function Compte({ searchParams }) {
  const { erreur } = await searchParams;
  return (
    <section className="wrap section" style={{ paddingTop: 48, maxWidth: 640 }}>
      <div className="eyebrow">Espace client</div>
      <h1 className="display" style={{ fontSize: 52, margin: '8px 0 12px' }}>Mes achats</h1>
      <p className="muted" style={{ lineHeight: 1.6 }}>Colle ton code de commande (ou le lien reçu après le paiement) pour retrouver tes téléchargements.</p>
      <form action={retrouver} className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label className="field">Code ou lien de commande
          <input name="code" className="input" required placeholder="ex. 3kF9…" autoComplete="off" />
        </label>
        {erreur ? <div className="alert alert-err">Code invalide.</div> : null}
        <button className="btn btn-primary" type="submit">Retrouver mes scripts</button>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>Code perdu ? Contacte-nous sur Discord avec l’e-mail utilisé pour payer.</p>
      </form>
    </section>
  );
}
