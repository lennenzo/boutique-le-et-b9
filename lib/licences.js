import crypto from 'node:crypto';
import { sql, ensureSchema } from './db';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Clé du type B9R-7KQ2-MX4P-9TZA-H3WN (sans 0/O ni 1/I pour éviter les erreurs de recopie).
export function genKey() {
  const groups = [];
  for (let g = 0; g < 4; g++) {
    let s = '';
    for (let i = 0; i < 4; i++) s += ALPHA[crypto.randomInt(ALPHA.length)];
    groups.push(s);
  }
  return 'B9R-' + groups.join('-');
}

export function normKey(k) {
  return String(k || '').trim().toUpperCase().slice(0, 40);
}

// Appelé dans la transaction d'achat : une licence par script acheté.
export async function createLicence(tx, { orderId = null, itemId = null, productId = null, productName = '', email = null, note = null }) {
  for (let i = 0; i < 5; i++) {
    const [l] = await tx`
      INSERT INTO store_b9r_licences (key, order_id, item_id, product_id, product_name, email, note)
      VALUES (${genKey()}, ${orderId}, ${itemId}, ${productId}, ${productName}, ${email}, ${note})
      ON CONFLICT (key) DO NOTHING RETURNING *`;
    if (l) return l;
  }
  throw new Error('Impossible de générer une clé unique');
}

export async function licencesForOrder(orderId) {
  await ensureSchema();
  return sql`SELECT * FROM store_b9r_licences WHERE order_id = ${orderId} ORDER BY id`;
}

// Garde une trace des refus, sans spammer : une ligne par (clé, ip, raison) toutes les 10 min.
export async function logRefusal({ licenceId = null, key, product, ip, hostname, reason }) {
  const [recent] = await sql`
    SELECT id FROM store_b9r_licence_logs
    WHERE coalesce(key,'') = ${key || ''} AND coalesce(ip,'') = ${ip || ''} AND reason = ${reason}
      AND created_at > now() - interval '10 minutes' LIMIT 1`;
  if (recent) return;
  await sql`INSERT INTO store_b9r_licence_logs (licence_id, key, product, ip, hostname, reason)
            VALUES (${licenceId}, ${key || null}, ${product || null}, ${ip || null}, ${hostname || null}, ${reason})`;
}

export const REASONS = {
  cle_inconnue: 'Clé inconnue',
  bloquee: 'Licence bloquée',
  remboursee: 'Commande remboursée',
  autre_script: 'Clé d’un autre script',
  autre_serveur: 'Autre serveur',
  requete: 'Requête invalide',
};
