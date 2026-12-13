import LoginForm from './LoginForm';
import Logo from '@/components/Logo';

export const metadata = { title: 'Connexion admin', robots: { index: false } };

export default function Connexion() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: 30 }}>
        <Logo sub="ADMIN" />
        <h1 className="display" style={{ fontSize: 34, margin: '26px 0 18px' }}>Connexion</h1>
        <LoginForm />
      </div>
    </div>
  );
}
