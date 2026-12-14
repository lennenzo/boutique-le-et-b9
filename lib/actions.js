'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { del } from '@vercel/blob';
import { sql, ensureSchema, getSetting, setSetting } from './db';
import { STICKER_KEYS } from './stickers';
import { getAdmin, checkCredentials, createSession, destroySession, configProblems } from './auth';
import { slugify, toCents } from './format';
import { syncCatalogue, removeFromCatalogue } from './discord';
import { CATEGORIES as CATS } from '@/lib/categories';

async function pushDiscord(id) {
  const [p] = await sql`SELECT * FROM store_b9r_products WHERE id = ${id}`;
  if (!p) return;
  const mid = await syncCatalogue(p);
  if ((mid || null) !== (p.discord_message_id || null)) await sql`UPDATE store_b9r_products SET discord_message_id = ${mid} WHERE id = ${id}`;
}

async function must() {
  const u = await getAdmin();
  if (!u) throw new Error('Non connecté');
  return u;
}

export async function login(_prev, formData) {
  const pb = configProblems().filter((x) => !x.startsWith('DATABASE_URL'));
  if (pb.length) return { error: pb.join(' ') };
  const user = checkCredentials(formData.get('user'), String(formData.get('pass') || ''));
  if (!user) return { error: 'Identifiant ou mot de passe incorrect.', user: String(formData.get('user') || '') };
  await createSession(user);
  redirect('/admin');
}

export async function logout() {
  await destroySession();
  redirect('/admin/connexion');
}

const FWS = ['ESX', 'QBCore', 'Qbox', 'ESX + QBCore', 'ESX + QBCore + Qbox', 'Standalone'];

export async function saveProduct(input) {
  await must();
  await ensureSchema();
  const name = String(input.name || '').trim().slice(0, 120);
  if (!name) return { error: 'Le nom est obligatoire.' };
  const price = toCents(input.price);
  if (price === null || price < 1) return { error: 'Prix invalide (0,01 € minimum).' };
  const compare = input.compare ? toCents(input.compare) : null;
  const images = (Array.isArray(input.images) ? input.images : []).filter((u) => /^https:\/\//.test(u)).slice(0, 8);
  const zipUrl = input.zip_url && /^https:\/\//.test(input.zip_url) ? input.zip_url : null;
  const row = {
    name,
    resource: String(input.resource || '').trim().slice(0, 80),
    short_desc: String(input.short_desc || '').trim().slice(0, 300),
    description: String(input.description || '').trim().slice(0, 8000),
    price_cents: price,
    compare_cents: compare && compare > price ? compare : null,
    framework: FWS.includes(input.framework) ? input.framework : 'ESX',
    category: CATS.includes(input.category) ? input.category : 'Serveur',
    version: String(input.version || '1.0.0').trim().slice(0, 20) || '1.0.0',
    zip_url: zipUrl,
    zip_name: zipUrl ? String(input.zip_name || '').slice(0, 200) : null,
    images: sql.json(images),
    visible: !!input.visible,
    stickers: sql.json((Array.isArray(input.stickers) ? input.stickers : []).filter((k) => STICKER_KEYS.includes(k)).slice(0, 4)),
    position: parseInt(input.position, 10) || 0,
  };

  const id = parseInt(input.id, 10);
  if (id) {
    await sql`UPDATE store_b9r_products SET ${sql(row)}, updated_at = now() WHERE id = ${id}`;
    await pushDiscord(id);
  } else {
    let slug = slugify(input.resource || name);
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM store_b9r_products WHERE slug = ${slug} OR slug LIKE ${slug + '-%'}`;
    if (n) slug = `${slug}-${n + 1}`;
    const [created] = await sql`INSERT INTO store_b9r_products ${sql({ ...row, slug })} RETURNING id`;
    await pushDiscord(created.id);
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function toggleVisible(id) {
  await must();
  await sql`UPDATE store_b9r_products SET visible = NOT visible, updated_at = now() WHERE id = ${parseInt(id, 10)}`;
  await pushDiscord(parseInt(id, 10));
  revalidatePath('/', 'layout');
}

export async function deleteProduct(id) {
  await must();
  const pid = parseInt(id, 10);
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM store_b9r_order_items WHERE product_id = ${pid}`;
  if (n) {
    // Déjà acheté : on le masque seulement, pour que les clients gardent leur téléchargement.
    await sql`UPDATE store_b9r_products SET visible = FALSE, updated_at = now() WHERE id = ${pid}`;
    await pushDiscord(pid);
    revalidatePath('/', 'layout');
    return { info: 'Ce script a déjà été acheté : il est masqué de la boutique au lieu d’être supprimé.' };
  }
  const [p] = await sql`DELETE FROM store_b9r_products WHERE id = ${pid} RETURNING images, zip_url, discord_message_id`;
  if (p?.discord_message_id) await removeFromCatalogue(p.discord_message_id);
  if (p && process.env.BLOB_READ_WRITE_TOKEN) {
    const urls = [...(p.images || []), ...(p.zip_url ? [p.zip_url] : [])];
    if (urls.length) await del(urls).catch(() => {});
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function resyncDiscord() {
  await must();
  await ensureSchema();
  const rows = await sql`SELECT id FROM store_b9r_products ORDER BY position ASC, created_at ASC`;
  for (const r of rows) await pushDiscord(r.id);
  return { info: `${rows.length} script(s) synchronisé(s) avec Discord.` };
}

export async function toggleDeco() {
  await must();
  const on = await getSetting('deco_stickers', true);
  await setSetting('deco_stickers', !on);
  revalidatePath('/', 'layout');
  return { on: !on };
}

// ---------- Licences ----------
export async function resetLicence(id) {
  await must();
  await sql`UPDATE store_b9r_licences SET ip = NULL, hostname = NULL, bound_at = NULL WHERE id = ${parseInt(id, 10)}`;
  revalidatePath('/admin/licences');
}

export async function toggleBlockLicence(id) {
  await must();
  await sql`UPDATE store_b9r_licences
            SET status = CASE WHEN status = 'active' THEN 'bloquee' ELSE 'active' END
            WHERE id = ${parseInt(id, 10)}`;
  revalidatePath('/admin/licences');
}

export async function createManualLicence(formData) {
  const u = await must();
  await ensureSchema();
  const pid = parseInt(formData.get('product'), 10);
  const [p] = await sql`SELECT id, name FROM store_b9r_products WHERE id = ${pid}`;
  if (!p) return;
  const email = String(formData.get('email') || '').trim().slice(0, 200) || null;
  const note = String(formData.get('note') || '').trim().slice(0, 200) || `Créée par ${u}`;
  const { createLicence } = await import('./licences');
  const l = await createLicence(sql, { productId: p.id, productName: p.name, email, note });
  revalidatePath('/admin/licences');
  redirect(`/admin/licences?q=${encodeURIComponent(l.key)}`);
}
