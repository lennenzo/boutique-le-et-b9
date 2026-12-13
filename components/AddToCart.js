'use client';
import { useCart } from './CartProvider';

export default function AddToCart({ product, label = 'Ajouter au panier', withIcon = false }) {
  const cart = useCart();
  const inCart = cart.has(product.id);
  return (
    <button
      type="button"
      className={inCart ? 'btn btn-ghost' : 'btn btn-primary'}
      onClick={() => (inCart ? cart.remove(product.id) : cart.add(product))}
    >
      {withIcon && <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{inCart ? <path d="m5 12 4 4L19 6"/> : <><path d="M5 8h14l1 13H4L5 8zM9 8V6a3 3 0 0 1 6 0v2"/><path d="M12 12v6m-3-3h6"/></>}</svg>}
      {inCart ? (withIcon ? 'Dans le panier' : 'Dans le panier ✓') : label}
    </button>
  );
}
