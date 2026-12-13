'use client';
import { useState, useTransition } from 'react';
import { toggleDeco } from '@/lib/actions';

export default function DecoToggle({ initial }) {
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 0 0' }}>
      <span style={{ fontSize: 14 }}>Stickers déco de Noël sur l’accueil</span>
      <button type="button" className={on ? 'badge' : 'badge badge-off'} style={{ border: 0, cursor: 'pointer', minHeight: 32 }} disabled={pending}
        onClick={() => start(async () => setOn((await toggleDeco()).on))}>
        {on ? 'Affichés' : 'Masqués'}
      </button>
    </div>
  );
}
