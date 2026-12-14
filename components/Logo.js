import Link from 'next/link';
import { SantaHat } from './Decor';

export default function Logo({ sub = 'SCRIPT', href = '/', festive = true }) {
  return (
    <Link href={href} className="logo" aria-label="B9R & Lennenzo Script, accueil">
      <span className="logo-mark">
        <img className="brand-mark-image" src="/images/b9r-lennenzo-mark.webp" alt="" aria-hidden="true" width="384" height="384" />
        {festive && <SantaHat />}
      </span>
      <span>
        <span className="logo-name">B9R &amp; LENNENZO</span>
        <span className="logo-sub">{sub}</span>
      </span>
    </Link>
  );
}
