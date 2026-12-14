import { requireAdmin } from '@/lib/auth';
import { ensureSchema } from '@/lib/db';
import { logout } from '@/lib/actions';
import Logo from '@/components/Logo';
import AdminNav from '@/components/AdminNav';
import AdminIcon from '@/components/admin/AdminIcon';
import { SoundToggle } from '@/components/UISounds';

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
        <Logo sub="ADMINISTRATION" href="/admin" festive={false} />
        <AdminNav />
        <div className="admin-side-bottom">
          <a className="admin-shop-link" href="/" target="_blank" rel="noreferrer"><AdminIcon name="external"/> Voir la boutique</a>
          <div className="admin-profile"><span className="admin-avatar">{String(user).slice(0,1).toUpperCase()}</span><div><strong>{user}</strong><small>Administrateur</small></div><SoundToggle/></div>
          <form action={logout}><button className="admin-logout" type="submit"><AdminIcon name="exit" size={17}/> Se déconnecter</button></form>
        </div>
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
