// Liaison Discord par webhooks (aucun bot nécessaire).
// DISCORD_WEBHOOK_CATALOGUE : salon où chaque script publié est posté (et mis à jour / retiré automatiquement)
// DISCORD_WEBHOOK_VENTES    : salon staff où chaque vente est annoncée
import { euros, siteUrl } from './format';
import { productStickers } from './stickers';

const COLOR = 0x8b5cf6;
// Photo de profil des messages : logo de la boutique (DISCORD_AVATAR_URL pour en mettre une autre).
const avatar = () => process.env.DISCORD_AVATAR_URL || `${siteUrl()}/images/b9r-lennenzo-avatar.png`;

function hook(name) {
  const url = process.env[name];
  return url && /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url.trim()) ? url.trim() : null;
}

async function call(url, method, body) {
  const r = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok && r.status !== 404) throw new Error(`Discord ${r.status} ${await r.text().catch(() => '')}`);
  return r.status === 204 || r.status === 404 ? null : r.json().catch(() => null);
}

function productEmbed(p) {
  const img = (p.images || []).find((u) => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u));
  const prix = p.compare_cents > p.price_cents ? `~~${euros(p.compare_cents)}~~ **${euros(p.price_cents)}**` : `**${euros(p.price_cents)}**`;
  return {
    title: p.name,
    url: `${siteUrl()}/script/${p.slug}`,
    description: [productStickers(p).length ? `🏷️ **${productStickers(p).map((x) => x.label).join(' · ')}**` : null, p.short_desc, '', `🛒 [Acheter sur la boutique](${siteUrl()}/script/${p.slug})`].filter((x) => x !== undefined && x !== null).join('\n').slice(0, 4000),
    color: COLOR,
    fields: [
      { name: 'Prix', value: prix, inline: true },
      { name: 'Framework', value: p.framework || '—', inline: true },
      { name: 'Version', value: p.version || '—', inline: true },
    ],
    ...(img ? { image: { url: img } } : {}),
    footer: { text: 'B9R & Lennenzo Script · paiement sécurisé, téléchargement immédiat' },
    timestamp: new Date().toISOString(),
  };
}

// Crée ou met à jour le message du script dans le salon catalogue. Renvoie l'id du message (ou null).
export async function syncCatalogue(p) {
  const url = hook('DISCORD_WEBHOOK_CATALOGUE');
  if (!url) return p.discord_message_id || null;
  try {
    if (!p.visible) {
      if (p.discord_message_id) await call(`${url}/messages/${p.discord_message_id}`, 'DELETE');
      return null;
    }
    const body = { username: 'Boutique B9R & Lennenzo', avatar_url: avatar(), embeds: [productEmbed(p)], allowed_mentions: { parse: [] } };
    if (p.discord_message_id) {
      const edited = await call(`${url}/messages/${p.discord_message_id}`, 'PATCH', body);
      if (edited) return p.discord_message_id; // sinon le message a été supprimé à la main : on le recrée
    }
    const created = await call(`${url}?wait=true`, 'POST', body);
    return created?.id || null;
  } catch (e) {
    console.error('[store_b9r] Discord catalogue :', e.message);
    return p.discord_message_id || null;
  }
}

export async function removeFromCatalogue(messageId) {
  const url = hook('DISCORD_WEBHOOK_CATALOGUE');
  if (!url || !messageId) return;
  await call(`${url}/messages/${messageId}`, 'DELETE').catch((e) => console.error('[store_b9r] Discord :', e.message));
}

function maskEmail(e) {
  if (!e) return 'inconnu';
  const [u, d] = String(e).split('@');
  return `${u.slice(0, 2)}${'•'.repeat(Math.max(1, Math.min(6, u.length - 2)))}@${d || ''}`;
}

export async function announceSale(order, items) {
  const url = hook('DISCORD_WEBHOOK_VENTES');
  if (!url) return;
  await call(url, 'POST', {
    username: 'Ventes B9R & Lennenzo',
    avatar_url: avatar(),
    allowed_mentions: { parse: [] },
    embeds: [{
      title: `💜 Nouvelle vente · ${euros(order.amount_cents)}`,
      color: 0x22c55e,
      fields: [
        { name: 'Scripts', value: items.map((i) => `• ${i.name}`).join('\n').slice(0, 1000) || '—' },
        { name: 'Client', value: maskEmail(order.email), inline: true },
        { name: 'Commande', value: `[Ouvrir](${siteUrl()}/commande/${order.token})`, inline: true },
      ],
      timestamp: new Date().toISOString(),
    }],
  }).catch((e) => console.error('[store_b9r] Discord ventes :', e.message));
}
