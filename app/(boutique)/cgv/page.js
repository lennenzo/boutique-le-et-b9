export const metadata = { title: 'CGV et remboursements' };

export default function CGV() {
  return (
    <section className="wrap section" style={{ paddingTop: 48, maxWidth: 860 }}>
      <div className="eyebrow">Légal</div>
      <h1 className="display" style={{ fontSize: 48, margin: '8px 0 24px' }}>CGV et remboursements</h1>
      <div className="card muted" style={{ padding: 28, lineHeight: 1.8 }}>
        <p style={{ marginTop: 0 }}><b style={{ color: 'var(--ink)' }}>À compléter par B9R &amp; Lennenzo</b> avant l’ouverture : identité du vendeur, contact, conditions de licence (un serveur par achat, revente interdite…), politique de remboursement.</p>
        <p>Contenu numérique fourni immédiatement après paiement : en validant la commande, le client demande l’exécution immédiate et renonce à son droit de rétractation (article L221-28 du Code de la consommation).</p>
        <p style={{ marginBottom: 0 }}>Les paiements sont traités par Stripe. Aucune donnée bancaire n’est stockée sur ce site.</p>
      </div>
    </section>
  );
}
