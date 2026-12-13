'use client';
import { useState } from 'react';

export default function CopyLink() {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href.split('?')[0]);
          setOk(true);
        } catch {}
      }}
    >
      {ok ? 'Lien copié ✓' : 'Copier le lien'}
    </button>
  );
}
