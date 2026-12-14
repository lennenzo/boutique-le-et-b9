import { euros } from '@/lib/format';
import { productStickers } from '@/lib/stickers';
import Sticker from './Sticker';

export default function ProductPrice({ product, className = '', showPromo = true }) {
  const promo = productStickers(product).find(s => s.key === 'promo');
  const onSale = product.compare_cents > product.price_cents;
  return (
    <div className={`product-price ${className}`}>
      <div className="product-price-values">
        <strong className="price-current">{euros(product.price_cents)}</strong>
        {onSale && <s className="price-before" aria-label={`Ancien prix : ${euros(product.compare_cents)}`}>{euros(product.compare_cents)}</s>}
      </div>
      {showPromo && promo && <Sticker s={promo} size="md" ariaLabel={`Réduction de ${promo.label.slice(1)}`} />}
    </div>
  );
}
