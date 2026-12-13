import { requireAdmin } from '@/lib/auth';
import { logout } from '@/lib/actions';
import Logo from '@/components/Logo';
import AdminNav from '@/components/AdminNav';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false } };

export default async function AdminLayout({ children }) {
  const user = await requireAdmin();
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
      <main className="admin-main">{children}</main>
    </div>
  );
}
