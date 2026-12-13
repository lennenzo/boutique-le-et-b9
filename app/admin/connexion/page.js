import LoginForm from './LoginForm';
import Logo from '@/components/Logo';
import { configProblems } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Connexion admin', robots: { index: false } };

export default function Connexion() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: 30 }}>
        <Logo sub="ADMIN" />
        <h1 className="display" style={{ fontSize: 34, margin: '26px 0 18px' }}>Connexion</h1>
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
