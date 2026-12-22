import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  User as UserIcon,
  X,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { apiRequest } from '../../services/api';
import { formatPKR } from '../../utils/currency';
import { BrandLogo } from './BrandLogo';
import { ProductVisual } from './ProductVisual';

interface Suggestion {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  price: number;
  image: string;
  visualKind: 'photo' | 'watch' | 'sunglasses' | 'backpack' | 'perfume' | 'hoodie' | 'shirt' | 'jeans' | 'kids' | 'home';
  visualAccent: string;
}

export function Header() {
  const { user, logout } = useAuth();
  const { route, navigate, cartCount, wishlist, setCartDrawerOpen, siteContent } = useStore();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiRequest<{ suggestions: Suggestion[] }>(
          `/api/products/search/suggestions?q=${encodeURIComponent(trimmed)}`,
        );
        setSuggestions(res.suggestions);
      } catch {
        setSuggestions([]);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const navMenus: Record<string, Array<{ label: string; to: string }>> = {
    shop: [
      { label: 'All Products', to: '/shop' },
      { label: 'Best Sellers', to: '/shop?section=best_sellers' },
      { label: 'New Arrivals', to: '/shop?section=new_arrivals' },
      { label: 'Special Offers', to: '/shop?section=special_offers' },
    ],
    men: [
      { label: "Men's Clothing", to: '/category/mens-clothing' },
      { label: 'Jackets & Hoodies', to: '/category/jackets-hoodies' },
      { label: 'Shirts & T-Shirts', to: '/category/shirts-tshirts' },
      { label: 'Jeans & Trousers', to: '/category/jeans-trousers' },
    ],
    women: [
      { label: "Women's Fashion", to: '/category/womens-fashion' },
      { label: 'Perfumes & Beauty', to: '/category/perfumes-beauty' },
      { label: 'Sunglasses', to: '/category/sunglasses' },
    ],
    kids: [{ label: 'Kids Collection', to: '/category/kids-collection' }],
    accessories: [
      { label: 'Watches', to: '/category/watches' },
      { label: 'Sunglasses', to: '/category/sunglasses' },
      { label: 'Bags & Backpacks', to: '/category/bags-backpacks' },
      { label: 'Perfumes & Beauty', to: '/category/perfumes-beauty' },
    ],
    more: [
      { label: 'Dry Fruits & Nuts', to: '/category/dry-fruits-nuts' },
      { label: 'Home & Lifestyle', to: '/category/home-lifestyle' },
      { label: 'Track Order', to: '/track-order' },
      { label: 'About Us', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'FAQs', to: '/faqs' },
    ],
  };

  const isHome = route === '/' || route === '';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0B0D] text-white shadow-lg border-b border-white/10">
      {/* Top Info Bar matching reference layout */}
      <div className="bg-[#060608] border-b border-white/8 text-[11px] sm:text-xs text-neutral-300">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-6 overflow-x-auto no-scrollbar whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 shrink-0">
              <Truck className="w-3.5 h-3.5 text-[#E0B84C]" />
              {siteContent.announcementItems[0] || 'Free Delivery All Over Pakistan'}
            </span>
            <span className="hidden sm:inline text-white/15">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 shrink-0">
              <RotateCcw className="w-3.5 h-3.5 text-[#E0B84C]" />
              Easy Returns
            </span>
            <span className="hidden md:inline text-white/15">|</span>
            <span className="hidden md:inline-flex items-center gap-1.5 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E0B84C]" />
              Secure Payments
            </span>
            <span className="hidden lg:inline text-white/15">|</span>
            <span className="hidden lg:inline-flex items-center gap-1.5 shrink-0">
              <Star className="w-3.5 h-3.5 text-[#E0B84C] fill-[#E0B84C]" />
              4.8/5 (25K+ Reviews)
            </span>
          </div>

          <div className="shrink-0">
            {user ? (
              <button
                onClick={() => navigate(user.role === 'admin' ? '/admin' : '/account')}
                className="inline-flex items-center gap-1.5 text-[#F0C969] hover:text-white transition-colors whitespace-nowrap"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-1.5 text-neutral-200 hover:text-[#F0C969] transition-colors whitespace-nowrap"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Login / Register</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-[68px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="xl:hidden p-2 -ml-2 text-neutral-300 hover:text-white transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
            aria-label="NORTHERNSTYLE Home"
          >
            <BrandLogo variant="light" compact />
          </button>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-1.5 shrink-0" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isHome
                ? 'bg-gold-gradient text-[#0B0B0D]'
                : 'text-neutral-200 hover:text-[#F0C969]'
            }`}
          >
            Home
          </button>

          {(['shop', 'men', 'women', 'kids', 'accessories', 'more'] as const).map((key) => {
            const label = key.charAt(0).toUpperCase() + key.slice(1);
            return (
              <div
                key={key}
                className="relative"
                onMouseEnter={() => setActiveDropdown(key)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveDropdown(null);
                    if (key === 'shop') navigate('/shop');
                    else if (key === 'men') navigate('/category/mens-clothing');
                    else if (key === 'women') navigate('/category/womens-fashion');
                    else if (key === 'kids') navigate('/category/kids-collection');
                    else if (key === 'accessories') navigate('/category/watches');
                    else navigate('/about');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-neutral-200 hover:text-[#F0C969] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{label}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>

                {activeDropdown === key && (
                  <div className="absolute left-0 top-full pt-1 w-52 z-50">
                    <div className="rounded-xl bg-[#151519] border border-white/10 shadow-2xl py-2">
                      {navMenus[key].map((item) => (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => {
                            setActiveDropdown(null);
                            navigate(item.to);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-neutral-200 hover:bg-white/8 hover:text-[#F0C969] transition-colors"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Search + Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 flex-1 justify-end max-w-[520px]">
          <div ref={searchRef} className="relative hidden md:block flex-1 max-w-[300px]">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search for products..."
                className="w-full h-10 pl-4 pr-10 rounded-full bg-[#17171B] border border-white/15 text-sm text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300 hover:text-[#F0C969] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {searchOpen && query.trim() && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl bg-[#16161A] border border-white/12 shadow-2xl overflow-hidden z-50">
                {suggestions.length === 0 ? (
                  <div className="px-4 py-4 text-sm text-neutral-400">
                    No direct matches for "{query}". Press Enter to search all items.
                  </div>
                ) : (
                  <div className="divide-y divide-white/8">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery('');
                          navigate(`/product/${s.slug}`);
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-white/6 transition-colors"
                      >
                        <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-neutral-200">
                          <ProductVisual
                            src={s.image}
                            alt={s.name}
                            visualKind={s.visualKind}
                            visualAccent={s.visualAccent}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate">{s.name}</p>
                          <p className="text-xs text-neutral-400">{s.categoryName}</p>
                        </div>
                        <span className="text-xs font-semibold text-[#F0C969] tabular-nums shrink-0">
                          {formatPKR(s.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/wishlist')}
            aria-label="Open wishlist"
            className="relative p-2 rounded-full text-neutral-200 hover:text-[#F0C969] hover:bg-white/5 transition-colors shrink-0"
          >
            <Heart className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
              {wishlist.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Open shopping cart"
            className="relative p-2 rounded-full text-neutral-200 hover:text-[#F0C969] hover:bg-white/5 transition-colors shrink-0"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          </button>

          {/* My Account Dropdown Button */}
          <div ref={accountRef} className="relative shrink-0 hidden sm:block">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-[#D4AF37]/70 bg-[#171511] text-[#F0C969] hover:bg-[#D4AF37]/15 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <UserIcon className="w-4 h-4" />
              <span>{user ? user.name.split(' ')[0] : 'My Account'}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-80" />
            </button>

            {accountOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-[#151519] border border-white/12 shadow-2xl py-2 z-50">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-white/10">
                      <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                      <p className="text-xs text-neutral-400 truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setAccountOpen(false); navigate('/account'); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-200 hover:bg-white/6 hover:text-[#F0C969]"
                    >
                      <UserIcon className="w-4 h-4" /> My Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAccountOpen(false); navigate('/orders'); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-200 hover:bg-white/6 hover:text-[#F0C969]"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </button>
                    {user.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => { setAccountOpen(false); navigate('/admin'); }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#F0C969] hover:bg-[#D4AF37]/10 font-medium"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-300 hover:bg-white/6 border-t border-white/10 mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => { setAccountOpen(false); navigate('/login'); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-white/6 hover:text-[#F0C969] font-medium"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAccountOpen(false); navigate('/register'); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-neutral-200 hover:bg-white/6 hover:text-[#F0C969]"
                    >
                      Create Account
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAccountOpen(false); navigate('/track-order'); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-neutral-300 hover:bg-white/6 border-t border-white/10 mt-1"
                    >
                      Track My Order
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAccountOpen(false); navigate('/admin'); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-[#F0C969] hover:bg-[#D4AF37]/10"
                    >
                      Admin Panel
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-white/10 bg-[#101014] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative md:hidden">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands..."
              className="w-full h-10 pl-4 pr-10 rounded-full bg-[#1B1B20] border border-white/15 text-sm text-white placeholder:text-neutral-400"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              { label: 'Home', to: '/' },
              { label: 'Shop All', to: '/shop' },
              { label: "Men's Clothing", to: '/category/mens-clothing' },
              { label: "Women's Fashion", to: '/category/womens-fashion' },
              { label: 'Jackets & Hoodies', to: '/category/jackets-hoodies' },
              { label: 'Shoes & Sneakers', to: '/category/shoes-sneakers' },
              { label: 'Dry Fruits & Nuts', to: '/category/dry-fruits-nuts' },
              { label: 'Kids Collection', to: '/category/kids-collection' },
              { label: 'Watches', to: '/category/watches' },
              { label: 'Perfumes', to: '/category/perfumes-beauty' },
              { label: 'Track Order', to: '/track-order' },
              { label: 'Admin Panel', to: '/admin' },
            ].map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(item.to);
                }}
                className="text-left px-3 py-2.5 rounded-lg bg-white/5 text-neutral-200 hover:text-[#F0C969]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
