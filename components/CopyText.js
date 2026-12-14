'use client';
import { useState } from 'react';

export default function CopyText({ text, label = 'Copier' }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); } catch {}
    }}>{ok ? 'Copié ✓' : label}</button>
  );
}
