import '@fontsource/anton/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import './globals.css';
import './ambience.css';
import './tags.css';
import './polish.css';
import UISounds from '@/components/UISounds';

export const metadata = {
  title: { default: 'B9R & Lennenzo Script · Scripts FiveM', template: '%s · B9R & Lennenzo Script' },
  description: 'Scripts FiveM prêts à l’emploi, faits et testés par B9R & Lennenzo. Paiement sécurisé, téléchargement immédiat.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body><UISounds>{children}</UISounds></body>
    </html>
  );
}
