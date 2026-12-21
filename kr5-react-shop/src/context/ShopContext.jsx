import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProducts } from '../api/productsApi';

const ShopContext = createContext(null);
const CART_KEY = 'electromir-react:cart';
const FAVORITES_KEY = 'electromir-react:favorites';
const PROMO_KEY = 'electromir-react:promo';
const THEME_KEY = 'electromir-react:theme';
const PROMOS = { ELECTRO10: 0.1, STUDENT5: 0.05 };

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [cart, setCart] = useState(() => {
    const stored = readStorage(CART_KEY, []);
    return Array.isArray(stored) ? stored.filter((item) => Number.isInteger(item.id) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  });
  const [favorites, setFavorites] = useState(() => {
    const stored = readStorage(FAVORITES_KEY, []);
    return Array.isArray(stored) ? stored.filter(Number.isInteger) : [];
  });
  const [promo, setPromo] = useState(() => {
    const value = readStorage(PROMO_KEY, '');
    return typeof value === 'string' && Object.hasOwn(PROMOS, value) ? value : '';
  });
  const [theme, setTheme] = useState(() => readStorage(THEME_KEY, 'light') === 'dark' ? 'dark' : 'light');

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Неизвестная ошибка загрузки.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);
  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem(PROMO_KEY, JSON.stringify(promo)); }, [promo]);
  useEffect(() => {
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const addToCart = useCallback((id) => {
    const product = products.find((item) => item.id === id);
    if (!product || !product.isAvailable) return false;
    setCart((current) => {
      const existing = current.find((item) => item.id === id);
      if (existing) return current.map((item) => item.id === id ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item);
      return [...current, { id, quantity: 1 }];
    });
    return true;
  }, [products]);

  const updateQuantity = useCallback((id, quantity) => {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.id !== id));
    } else {
      setCart((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.min(10, quantity) } : item));
    }
  }, []);
  const removeFromCart = useCallback((id) => setCart((current) => current.filter((item) => item.id !== id)), []);
  const clearCart = useCallback(() => { setCart([]); setPromo(''); }, []);
  const toggleFavorite = useCallback((id) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]), []);
  const applyPromo = useCallback((code) => {
    const normalized = code.trim().toUpperCase();
    if (!Object.hasOwn(PROMOS, normalized)) return false;
    setPromo(normalized);
    return true;
  }, []);
  const clearPromo = useCallback(() => setPromo(''), []);
  const toggleTheme = useCallback(() => setTheme((current) => current === 'light' ? 'dark' : 'light'), []);

  const cartDetails = useMemo(() => {
    const items = cart.map((entry) => {
      const product = products.find((item) => item.id === entry.id);
      return product ? { ...product, quantity: entry.quantity, lineTotal: product.price * entry.quantity } : null;
    }).filter(Boolean);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const discount = promo ? Math.round(subtotal * PROMOS[promo]) : 0;
    return { items, count, subtotal, discount, total: subtotal - discount };
  }, [cart, products, promo]);

  const value = useMemo(() => ({
    products, loading, loadError, reloadProducts: loadCatalog,
    cart, cartDetails, addToCart, updateQuantity, removeFromCart, clearCart,
    favorites, toggleFavorite, promo, applyPromo, clearPromo, theme, toggleTheme
  }), [products, loading, loadError, loadCatalog, cart, cartDetails, addToCart, updateQuantity, removeFromCart, clearCart, favorites, toggleFavorite, promo, applyPromo, clearPromo, theme, toggleTheme]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop должен вызываться внутри ShopProvider');
  return context;
}
