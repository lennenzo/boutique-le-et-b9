import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE = 'store_b9r_admin';
const DUREE = 60 * 60 * 24 * 7; // 7 jours

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 16) throw new Error('ADMIN_SECRET manquant ou trop court (16 caractères minimum)');
  return s;
}

function sign(data) {
  return crypto.createHmac('sha256', secret()).update(data).digest('base64url');
}

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// ADMIN_USERS="b9r:motdepasse,lennenzo:motdepasse"
export function checkCredentials(user, pass) {
  const list = String(process.env.ADMIN_USERS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean)
    .map((e) => {
      const i = e.indexOf(':');
      return [e.slice(0, i).trim().toLowerCase(), e.slice(i + 1)];
    });
  const u = String(user || '').trim().toLowerCase();
  let ok = false;
  for (const [n, p] of list) if (n && p && same(n, u) && same(p, pass)) ok = true;
  return ok ? u : null;
}

export async function createSession(user) {
  const exp = Math.floor(Date.now() / 1000) + DUREE;
  const data = Buffer.from(JSON.stringify({ u: user, exp })).toString('base64url');
  const jar = await cookies();
  jar.set(COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DUREE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export function configProblems() {
  const out = [];
  if (!process.env.DATABASE_URL) out.push('DATABASE_URL manquant : crée la base Neon dans Vercel > Storage et connecte-la au projet.');
  if (!process.env.ADMIN_USERS) out.push('ADMIN_USERS manquant (ex. b9r:motdepasse,lennenzo:motdepasse).');
  if (!process.env.ADMIN_SECRET || process.env.ADMIN_SECRET.length < 16) out.push('ADMIN_SECRET manquant ou trop court (16 caractères minimum).');
  return out;
}

export async function getAdmin() {
  if (!process.env.ADMIN_SECRET || process.env.ADMIN_SECRET.length < 16) return null;
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw || !raw.includes('.')) return null;
  const [data, sig] = raw.split('.');
  try {
    if (!same(sign(data), sig)) return null;
    const { u, exp } = JSON.parse(Buffer.from(data, 'base64url').toString());
    if (!u || exp < Date.now() / 1000) return null;
    return u;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const u = await getAdmin();
  if (!u) redirect('/admin/connexion');
  return u;
}
