import { requireAdmin } from '@/lib/auth';
import { ensureSchema } from '@/lib/db';
import { logout } from '@/lib/actions';
import Logo from '@/components/Logo';
import AdminNav from '@/components/AdminNav';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false } };

export default async function AdminLayout({ children }) {
  const user = await requireAdmin();
  let dbError = null;
  try {
    await ensureSchema();
  } catch (e) {
    dbError = e.message;
  }
  return (
    <div className="admin">
      <aside className="admin-side">
        <Logo sub="ADMIN" href="/admin" />
        <AdminNav />
        <form action={logout} style={{ marginTop: 'auto', padding: '0 4px' }}>
          <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>Connecté : <b style={{ color: '#fff' }}>{user}</b></div>
          <button className="btn btn-ghost btn-sm" type="submit">Se déconnecter</button>
        </form>
      </aside>
      <main className="admin-main">
        {dbError ? (
          <div className="card" style={{ padding: 24 }}>
            <h1 className="display" style={{ fontSize: 32, margin: '0 0 10px' }}>Base de données injoignable</h1>
            <p className="muted" style={{ lineHeight: 1.6 }}>
              Vérifie dans Vercel &gt; Storage qu’une base <b>Neon</b> est créée et <b>connectée</b> à ce projet (variable <code>DATABASE_URL</code>), puis fais Redeploy.
            </p>
            <div className="alert alert-err">{dbError}</div>
          </div>
        ) : children}
      </main>
    </div>
  );
}
