'use client';
import { useState, useTransition } from 'react';
import { resyncDiscord } from '@/lib/actions';

export default function DiscordSync() {
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  return (
    <div style={{ marginTop: 14 }}>
      <button type="button" className="btn btn-ghost btn-sm" disabled={pending}
        onClick={() => start(async () => setMsg((await resyncDiscord())?.info || ''))}>
        {pending ? 'Synchronisation…' : 'Republier tout le catalogue sur Discord'}
      </button>
      {msg ? <div className="alert alert-ok" style={{ marginTop: 10 }}>{msg}</div> : null}
    </div>
  );
}
