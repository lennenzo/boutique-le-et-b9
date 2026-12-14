import { NextResponse } from 'next/server';
import { sql, ensureSchema } from '@/lib/db';
import { normKey, logRefusal } from '@/lib/licences';

export const dynamic = 'force-dynamic';

// Appelé par le module licence_b9r au démarrage du script sur le serveur FiveM.
// La 1re IP qui utilise une clé est liée à cette clé ; une autre IP est refusée
// tant que l'admin n'a pas « Réinitialisé le serveur » de la licence.
function clientIp(req) {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '';
}

const MSG = {
  cle_inconnue: 'Clé de licence inconnue. Vérifie Config.Licence.',
  bloquee: 'Cette licence est bloquée. Contacte le support.',
  remboursee: 'Commande remboursée : licence désactivée.',
  autre_script: 'Cette clé appartient à un autre script.',
  autre_serveur: 'Cette clé est déjà utilisée sur un autre serveur. Demande une réinitialisation au support.',
  requete: 'Requête invalide.',
};

function refuse(reason, nonce) {
  return NextResponse.json({ ok: false, reason, message: MSG[reason], nonce: nonce || null }, { status: 200 });
}

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const key = normKey(body.key);
  const product = String(body.product || '').trim().toLowerCase().slice(0, 80);
  const nonce = String(body.nonce || '').slice(0, 64);
  const hostname = String(body.hostname || '').replace(/\^\d/g, '').slice(0, 120) || null;
  const ip = clientIp(req);
  if (!key || !nonce || !ip) return refuse('requete', nonce);

  await ensureSchema();
  const [l] = await sql`
    SELECT l.*, o.status AS order_status, p.resource, p.slug
    FROM store_b9r_licences l
    LEFT JOIN store_b9r_orders o ON o.id = l.order_id
    LEFT JOIN store_b9r_products p ON p.id = l.product_id
    WHERE l.key = ${key}`;
  const deny = async (reason) => {
    await logRefusal({ licenceId: l?.id || null, key, product, ip, hostname, reason });
    return refuse(reason, nonce);
  };
  if (!l) return deny('cle_inconnue');
  if (l.order_id && l.order_status && l.order_status !== 'payee') return deny('remboursee');
  if (l.status !== 'active') return deny('bloquee');
  if (product && l.product_id) {
    const names = [l.resource, l.slug].filter(Boolean).map((x) => x.toLowerCase());
    if (names.length && !names.includes(product)) return deny('autre_script');
  }
  let ok = l;
  if (!l.ip) {
    const [b] = await sql`UPDATE store_b9r_licences SET ip = ${ip}, bound_at = now()
                          WHERE id = ${l.id} AND ip IS NULL RETURNING *`;
    ok = b || (await sql`SELECT * FROM store_b9r_licences WHERE id = ${l.id}`)[0];
  }
  if (ok.ip !== ip) return deny('autre_serveur');
  await sql`UPDATE store_b9r_licences SET last_check = now(), checks = checks + 1, hostname = coalesce(${hostname}, hostname)
            WHERE id = ${l.id}`;
  return NextResponse.json({ ok: true, nonce, key, product: l.resource || l.slug || product, message: 'Licence valide' });
}

export async function GET() {
  return NextResponse.json({ ok: false, message: 'Utilise POST {key, product, nonce, hostname}.' }, { status: 405 });
}
