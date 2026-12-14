import postgres from 'postgres';

// Une seule connexion réutilisée entre les requêtes (important sur Vercel).
const g = globalThis;
export const sql =
  g.__store_b9r_sql ||
  (g.__store_b9r_sql = postgres(process.env.DATABASE_URL || 'postgres://localhost/store_b9r', {
    max: 3,
    idle_timeout: 20,
    prepare: false, // compatible avec les connexions « pooler » de Neon
    ssl: process.env.DATABASE_URL && !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? 'require' : false,
  }));

let ready;
// Crée les tables au premier appel (préfixe store_b9r_).
export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS store_b9r_products (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        resource TEXT NOT NULL DEFAULT '',
        short_desc TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        price_cents INTEGER NOT NULL DEFAULT 0,
        compare_cents INTEGER,
        framework TEXT NOT NULL DEFAULT 'ESX',
        category TEXT NOT NULL DEFAULT 'Serveur',
        version TEXT NOT NULL DEFAULT '1.0.0',
        zip_url TEXT,
        zip_name TEXT,
        images JSONB NOT NULL DEFAULT '[]'::jsonb,
        visible BOOLEAN NOT NULL DEFAULT TRUE,
        position INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`ALTER TABLE store_b9r_products ADD COLUMN IF NOT EXISTS discord_message_id TEXT`;
      await sql`ALTER TABLE store_b9r_products ADD COLUMN IF NOT EXISTS stickers JSONB NOT NULL DEFAULT '[]'::jsonb`;
      await sql`CREATE TABLE IF NOT EXISTS store_b9r_promo_codes (
        id SERIAL PRIMARY KEY,
        code TEXT UNIQUE NOT NULL CHECK (code ~ '^[A-Z0-9_-]{3,32}$'),
        kind TEXT NOT NULL CHECK (kind IN ('percent', 'fixed')),
        value INTEGER NOT NULL CHECK ((kind = 'percent' AND value BETWEEN 1 AND 99) OR (kind = 'fixed' AND value BETWEEN 1 AND 10000000)),
        product_id INTEGER REFERENCES store_b9r_products(id) ON DELETE CASCADE,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS store_b9r_settings (key TEXT PRIMARY KEY, value JSONB NOT NULL)`;
      await sql`CREATE TABLE IF NOT EXISTS store_b9r_orders (
        id SERIAL PRIMARY KEY,
        stripe_session TEXT UNIQUE NOT NULL,
        token TEXT UNIQUE NOT NULL,
        email TEXT,
        amount_cents INTEGER NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'eur',
        status TEXT NOT NULL DEFAULT 'payee',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS store_b9r_order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES store_b9r_orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES store_b9r_products(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        price_cents INTEGER NOT NULL DEFAULT 0,
        downloads INTEGER NOT NULL DEFAULT 0
      )`;
      await sql`ALTER TABLE store_b9r_order_items ADD COLUMN IF NOT EXISTS promo_code TEXT`;
      await sql`ALTER TABLE store_b9r_order_items ADD COLUMN IF NOT EXISTS promo_code_id INTEGER`;
    })().catch((e) => {
      ready = undefined;
      throw e;
    });
  }
  return ready;
}

export async function listProducts({ all = false } = {}) {
  await ensureSchema();
  return all
    ? sql`SELECT * FROM store_b9r_products ORDER BY position ASC, created_at DESC`
    : sql`SELECT * FROM store_b9r_products WHERE visible = TRUE ORDER BY position ASC, created_at DESC`;
}

export async function getProductBySlug(slug) {
  await ensureSchema();
  const [p] = await sql`SELECT * FROM store_b9r_products WHERE slug = ${slug} AND visible = TRUE`;
  return p || null;
}

export async function getPublicStats() {
  await ensureSchema();
  const [s] = await sql`SELECT
    (SELECT count(*) FROM store_b9r_products WHERE visible = TRUE)::int AS scripts,
    (SELECT count(DISTINCT lower(email)) FROM store_b9r_orders WHERE status = 'payee')::int AS clients,
    (SELECT count(*) FROM store_b9r_orders WHERE status = 'payee')::int AS commandes,
    (SELECT coalesce(sum(downloads), 0) FROM store_b9r_order_items)::int AS telechargements`;
  return s;
}

export async function getSetting(key, fallback) {
  await ensureSchema();
  const [r] = await sql`SELECT value FROM store_b9r_settings WHERE key = ${key}`;
  return r ? r.value : fallback;
}

export async function setSetting(key, value) {
  await ensureSchema();
  await sql`INSERT INTO store_b9r_settings (key, value) VALUES (${key}, ${sql.json(value)})
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}
