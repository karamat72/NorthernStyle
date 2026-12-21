import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiRequest } from '../services/api';
import type { Banner, CartItem, Category, Order, Product, Review, SiteContent } from '../types/store';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface HomePayload {
  banners: Banner[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  siteContent: SiteContent;
  paymentConfig: {
    codEnabled: boolean;
    onlineGatewayEnabled: boolean;
  };
}

interface StoreContextValue {
  route: string;
  navigate: (to: string) => void;
  banners: Banner[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  siteContent: SiteContent;
  paymentConfig: { codEnabled: boolean; onlineGatewayEnabled: boolean };
  loading: boolean;
  refreshStore: () => Promise<void>;
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, quantity?: number, size?: string, color?: string, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  lastOrder: Order | null;
  setLastOrder: (order: Order | null) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_CONTENT: SiteContent = {
  brandTagline: 'Style Beyond Limits.',
  announcementItems: [
    'Free Delivery All Over Pakistan',
    'Easy Returns',
    'Secure Payments',
    '4.8/5 (25K+ Reviews)',
  ],
  freeShippingThreshold: 4999,
  standardShippingFee: 299,
  supportPhone: '+92 300 0845201',
  supportEmail: 'care@northernstyle.pk',
  warehouseCity: 'Lahore & Islamabad Dispatch Hubs',
  aboutStory: '',
  aboutMission: '',
};

const CART_STORAGE_KEY = 'ns_guest_cart';
const WISHLIST_STORAGE_KEY = 'ns_guest_wishlist';

const readJsonStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user, token } = useAuth();

  // Hash-safe SPA path navigation works reliably inside preview iframes
  const [route, setRoute] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && hash.startsWith('/')) return hash;
    return window.location.pathname || '/';
  });

  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [paymentConfig, setPaymentConfig] = useState({ codEnabled: true, onlineGatewayEnabled: false });
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => readJsonStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJsonStorage<string[]>(WISHLIST_STORAGE_KEY, []));

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((to: string) => {
    const target = to.startsWith('/') ? to : `/${to}`;
    window.location.hash = `#${target}`;
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      setRoute(hash && hash.startsWith('/') ? hash : '/');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const data = await apiRequest<HomePayload>('/api/content/home');
      setBanners(data.banners);
      setCategories(data.categories);
      setProducts(data.products);
      setReviews(data.reviews);
      setSiteContent(data.siteContent);
      setPaymentConfig(data.paymentConfig);
    } catch {
      pushToast('Unable to load latest catalog from server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  // Persist guest cart & wishlist locally
  useEffect(() => {
    if (!token) {
      try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      } catch {
        // Ignore quota errors
      }
    }
  }, [cart, token]);

  useEffect(() => {
    if (!token) {
      try {
        window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
      } catch {
        // Ignore quota errors
      }
    }
  }, [wishlist, token]);

  // Merge guest cart/wishlist with user's server account on login
  useEffect(() => {
    if (!user || !token) return;
    if (user.cart && user.cart.length > 0 && cart.length === 0) {
      setCart(user.cart);
    }
    if (user.wishlist && user.wishlist.length > 0 && wishlist.length === 0) {
      setWishlist(user.wishlist);
    }
  }, [user, token]); // eslint-disable-line react-hooks/exhaustive-deps

  const syncCartRemote = useCallback(
    (items: CartItem[]) => {
      if (!token) return;
      void apiRequest('/api/user/cart', {
        method: 'PUT',
        body: JSON.stringify({ items }),
      }).catch(() => {});
    },
    [token],
  );

  const syncWishlistRemote = useCallback(
    (productIds: string[]) => {
      if (!token) return;
      void apiRequest('/api/user/wishlist', {
        method: 'PUT',
        body: JSON.stringify({ productIds }),
      }).catch(() => {});
    },
    [token],
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, size?: string, color?: string, openDrawer = false) => {
      if (product.stock <= 0) {
        pushToast(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const chosenSize = size || product.sizes[0] || 'Standard';
      const chosenColor = color || product.colors[0] || 'Classic';

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.size === chosenSize && item.color === chosenColor,
        );
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.map((item, i) =>
            i === idx ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) } : item,
          );
        } else {
          next = [...prev, { productId: product.id, quantity: Math.min(product.stock, quantity), size: chosenSize, color: chosenColor }];
        }
        syncCartRemote(next);
        return next;
      });
      pushToast(`Added "${product.name}" to your bag.`);
      if (openDrawer) setCartDrawerOpen(true);
    },
    [pushToast, syncCartRemote],
  );

  const updateCartQty = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      setCart((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((item) => !(item.productId === productId && item.size === size && item.color === color))
            : prev.map((item) =>
                item.productId === productId && item.size === size && item.color === color
                  ? { ...item, quantity: Math.max(1, Math.min(20, quantity)) }
                  : item,
              );
        syncCartRemote(next);
        return next;
      });
    },
    [syncCartRemote],
  );

  const removeFromCart = useCallback(
    (productId: string, size: string, color: string) => {
      setCart((prev) => {
        const next = prev.filter(
          (item) => !(item.productId === productId && item.size === size && item.color === color),
        );
        syncCartRemote(next);
        return next;
      });
      pushToast('Item removed from bag.', 'info');
    },
    [pushToast, syncCartRemote],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    syncCartRemote([]);
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, [syncCartRemote]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        syncWishlistRemote(next);
        pushToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', exists ? 'info' : 'success');
        return next;
      });
    },
    [pushToast, syncWishlistRemote],
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  }, [cart, products]);

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        banners,
        categories,
        products,
        reviews,
        siteContent,
        paymentConfig,
        loading,
        refreshStore,
        cart,
        wishlist,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartDrawerOpen,
        setCartDrawerOpen,
        quickViewProduct,
        setQuickViewProduct,
        lastOrder,
        setLastOrder,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
