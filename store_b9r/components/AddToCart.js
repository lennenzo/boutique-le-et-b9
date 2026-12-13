'use client';
import { useCart } from './CartProvider';

export default function AddToCart({ product, label = 'Ajouter au panier' }) {
  const cart = useCart();
  const inCart = cart.has(product.id);
  return (
    <button
      type="button"
      className={inCart ? 'btn btn-ghost' : 'btn btn-primary'}
      onClick={() => (inCart ? cart.remove(product.id) : cart.add(product))}
    >
      {inCart ? 'Dans le panier ✓' : label}
    </button>
  );
}
