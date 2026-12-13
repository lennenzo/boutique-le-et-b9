import LoginForm from './LoginForm';
import Logo from '@/components/Logo';
import { configProblems } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Connexion admin', robots: { index: false } };

export default function Connexion() {
  return (
    <div className="admin-login">
      <div className="card admin-login-card">
        <Logo sub="ADMINISTRATION" festive={false} />
        <h1>Connexion</h1><p className="muted">Accède à la gestion de ta boutique.</p>
        {configProblems().length ? (
          <div className="alert alert-err" style={{ marginBottom: 16, lineHeight: 1.6 }}>
            Configuration Vercel incomplète (Settings &gt; Environment Variables, puis Redeploy) :
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{configProblems().map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ) : null}
        <LoginForm />
      </div>
    </div>
  );
}
