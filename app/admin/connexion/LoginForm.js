'use client';
import { useActionState } from 'react';
import { login } from '@/lib/actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <label className="field">Identifiant
        <input name="user" className="input" autoComplete="username" required defaultValue={state?.user || ''} key={state?.user || 'u'} />
      </label>
      <label className="field">Mot de passe
        <input name="pass" type="password" className="input" autoComplete="current-password" required />
      </label>
      {state?.error ? <div className="alert alert-err">{state.error}</div> : null}
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? 'Connexion…' : 'Se connecter'}</button>
    </form>
  );
}
