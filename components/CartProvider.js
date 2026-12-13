'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const Ctx = createContext(null);
const KEY = 'store_b9r_panier';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(KEY) || '[]'));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  // Un script ne s'achète qu'une fois : pas de quantité.
  const add = useCallback((p) => setItems((l) => (l.some((x) => x.id === p.id) ? l : [...l, p])), []);
  const remove = useCallback((id) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const has = useCallback((id) => items.some((x) => x.id === id), [items]);

  return <Ctx.Provider value={{ items, add, remove, clear, has, loaded }}>{children}</Ctx.Provider>;
}

export function useCart() {
  return useContext(Ctx);
}
