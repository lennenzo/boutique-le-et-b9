import Link from 'next/link';
import { SantaHat } from './Decor';

export default function Logo({ sub = 'SCRIPT', href = '/', festive = true }) {
  return (
    <Link href={href} className="logo" aria-label="B9R & Lennenzo Script, accueil">
      <span className="logo-mark">
        <span>B9R</span>
        {festive && <SantaHat />}
      </span>
      <span>
        <span className="logo-name">B9R &amp; LENNENZO</span>
        <span className="logo-sub">{sub}</span>
      </span>
    </Link>
  );
}
