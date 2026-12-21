import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Headphones,
  Heart,
  Menu,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Snowflake,
  Star,
  Tag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { ProductCard } from '../components/common/ProductCard';
import { ProductVisual } from '../components/common/ProductVisual';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';

function BestSellersStrip({ products }: { products: Array<{ product: Product; badgeOverride?: number }> }) {
  const { navigate, toggleWishlist, isInWishlist, addToCart, setQuickViewProduct } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  if (products.length === 0) return null;

  return (
    <section className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <Flame className="w-6 h-6 text-[#E2532B] fill-[#E2532B]/20 mt-0.5 shrink-0" />
          <div className="leading-tight">
            <h2 className="font-display font-bold text-[20px] sm:text-[22px] text-[#111114]">
              Best Sellers
            </h2>
            <p className="text-[12.5px] text-neutral-600 mt-0.5">
              Top Rated Products, Loved by Customers
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/shop?section=best_sellers')}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-neutral-300/90 hover:border-[#D4AF37] text-[12px] font-semibold text-[#111114] underline underline-offset-2 decoration-neutral-400 shadow-xs transition-colors whitespace-nowrap"
        >
          <span>View All Products</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scroll('left')}
          aria-label="Scroll Best Sellers left"
          className="hidden md:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#111114] text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] items-center justify-center shadow-lg transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          className="grid grid-flow-col auto-cols-[46%] sm:auto-cols-[31%] md:auto-cols-[23.5%] lg:auto-cols-[15.6%] xl:grid-cols-8 xl:grid-flow-row xl:auto-cols-auto gap-3 overflow-x-auto no-scrollbar pb-1 scroll-smooth"
        >
          {products.map(({ product, badgeOverride }) => {
            const discount = badgeOverride ?? product.discountPercent;
            const wished = isInWishlist(product.id);
            return (
              <article
                key={product.id}
                className="group relative bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(17,17,20,0.06)] hover:shadow-[0_10px_24px_rgba(17,17,20,0.12)] border border-neutral-200/70 transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
              >
                <div className="relative aspect-[1/1.02] bg-[#EEEEF2] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.slug}`)}
                    className="w-full h-full block"
                    aria-label={product.name}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ProductCardVisualProxy product={product} />
                    )}
                  </button>

                  {discount > 0 && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#1B4D2B] text-white text-[10.5px] font-bold tabular-nums shadow-xs">
                      -{discount}%
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                      wished
                        ? 'bg-red-50 text-red-600'
                        : 'bg-white text-neutral-700 hover:text-red-600'
                    }`}
                  >
                    <HeartIcon filled={wished} />
                  </button>

                  <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="flex-1 h-7 rounded-full bg-white/95 text-[#111114] text-[10px] font-semibold shadow-sm"
                    >
                      Quick View
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(product, 1, product.sizes[0], product.colors[0], true)}
                      className="flex-1 h-7 rounded-full bg-[#0B0B0D] text-[#F0C969] text-[10px] font-semibold shadow-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scroll('right')}
          aria-label="Scroll Best Sellers right"
          className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#111114] text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] items-center justify-center shadow-lg transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return <Heart className={`w-3.5 h-3.5 ${filled ? 'fill-red-600' : ''}`} />;
}

function ProductCardVisualProxy({ product }: { product: Product }) {
  return (
    <ProductVisual
      src={product.image}
      alt={product.name}
      visualKind={product.visualKind}
      visualAccent={product.visualAccent}
      visualLabel={product.visualLabel}
      className="transition-transform duration-300 group-hover:scale-105"
    />
  );
}

function ProductCarouselSection({
  title,
  subtitle,
  icon,
  products,
  viewAllLink,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  products: Product[];
  viewAllLink: string;
}) {
  const { navigate } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  if (products.length === 0) return null;

  return (
    <section className="max-w-[1440px] mx-auto px-4 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0">{icon}</div>
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#111114] leading-tight">
              {title}
            </h2>
            <p className="text-sm text-neutral-500 mt-0.5">{subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(viewAllLink)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-neutral-200 hover:border-[#D4AF37] text-xs font-semibold text-[#111114] shadow-xs transition-colors whitespace-nowrap"
        >
          <span>View All Products</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scroll('left')}
          aria-label={`Scroll ${title} left`}
          className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#0B0B0D] text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] items-center justify-center shadow-lg transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          className="grid grid-flow-col auto-cols-[72%] sm:auto-cols-[44%] md:auto-cols-[31%] lg:auto-cols-[23.8%] xl:auto-cols-[19%] gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll('right')}
          aria-label={`Scroll ${title} right`}
          className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#0B0B0D] text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] items-center justify-center shadow-lg transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

// Exact 10 sidebar categories & order visible in the reference screenshot
const REFERENCE_SIDEBAR_SLUGS = [
  'mens-clothing',
  'womens-fashion',
  'jackets-hoodies',
  'shoes-sneakers',
  'bags-backpacks',
  'watches',
  'sunglasses',
  'perfumes-beauty',
  'kids-collection',
  'dry-fruits-nuts',
];

// Exact 8 Best Sellers visual slots matching the reference row left-to-right
const REFERENCE_BEST_SELLER_ORDER: Array<{ id: string; badge: number }> = [
  { id: 'prod-3', badge: 30 },  // Sneaker (-30%)
  { id: 'prod-10', badge: 25 }, // Beige Hoodie (-25%)
  { id: 'prod-2', badge: 20 },  // Embroidered Kurta (-20%)
  { id: 'prod-9', badge: 35 },  // Black Backpack (-35%)
  { id: 'prod-7', badge: 25 },  // Sunglasses (-25%)
  { id: 'prod-8', badge: 40 },  // Dark Perfume (-40%)
  { id: 'prod-5', badge: 15 },  // Dry Fruits Bowl (-15%)
  { id: 'prod-15', badge: 20 }, // Kids Bear Hoodie (-20%)
];

export function HomePage() {
  const { banners, categories, products, reviews, loading, navigate } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);

  const activeBanners = banners.length > 0 ? banners : [];
  const totalDots = Math.max(activeBanners.length, 6);
  const currentBanner = activeBanners[slideIdx % Math.max(1, activeBanners.length)];

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  const sidebarCategories = REFERENCE_SIDEBAR_SLUGS.map((slug) =>
    categories.find((c) => c.slug === slug),
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  const bestSellersOrdered = REFERENCE_BEST_SELLER_ORDER.map((entry) => {
    const found = products.find((p) => p.id === entry.id);
    return found ? { product: found, badgeOverride: entry.badge } : null;
  }).filter((item): item is { product: Product; badgeOverride: number } => Boolean(item));

  const promoCards = [
    {
      title: "Men's Collection",
      subtitle: 'Trendy Styles for Men',
      to: '/category/mens-clothing',
      bg: '#3B4E6B',
      image: '/src/assets/images/product_black_puffer_1797854986200.jpg',
    },
    {
      title: "Women's Fashion",
      subtitle: 'Elegant & Modern',
      to: '/category/womens-fashion',
      bg: '#8D5868',
      image: '/src/assets/images/product_womens_kurta_1797854989208.jpg',
    },
    {
      title: 'Shoes & Sneakers',
      subtitle: 'Step Up Your Style',
      to: '/category/shoes-sneakers',
      bg: '#23252A',
      image: '/src/assets/images/product_sneakers_1797854989572.jpg',
    },
    {
      title: 'Jackets & Hoodies',
      subtitle: 'Stay Warm, Stay Stylish',
      to: '/category/jackets-hoodies',
      bg: '#224A38',
      image: '/src/assets/images/product_varsity_jacket_1797854988947.jpg',
    },
    {
      title: 'Dry Fruits',
      subtitle: 'Healthy & Nutritious',
      to: '/category/dry-fruits-nuts',
      bg: '#7B4B1B',
      image: '/src/assets/images/product_dry_fruits_1797854990705.jpg',
    },
  ];

  const bySection = (key: Product['sections'][number]) =>
    products.filter((p) => p.sections.includes(key));

  return (
    <div className="bg-[#F5F5F7]">
      {/* Dark Upper Showcase Band matching reference image framing */}
      <div className="bg-[#0B0B0D] pb-5 pt-3.5">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 space-y-4">
          {/* Row 1: Left Categories Card + Right Hero & Trust Strip */}
          <div className="flex flex-col lg:flex-row gap-4 items-stretch">
            {/* Floating Left All Categories Card (Exact 10 rows) */}
            <aside className="hidden lg:flex flex-col w-[240px] shrink-0 rounded-2xl bg-[#1A1B20] border border-white/10 shadow-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2.5 text-white font-display font-semibold text-[13.5px]">
                <Menu className="w-4 h-4 text-[#F0C969]" />
                <span>All Categories</span>
              </div>
              <div className="flex-1 divide-y divide-white/[0.06] flex flex-col justify-between">
                {sidebarCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(`/category/${cat.slug}`)}
                    className="w-full flex-1 px-4 py-2 flex items-center justify-between text-left text-[13px] text-neutral-100 hover:bg-white/[0.06] hover:text-[#F0C969] transition-colors group"
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <span className="text-neutral-300 group-hover:text-[#F0C969] transition-colors shrink-0">
                        <CategoryIcon name={cat.icon} className="w-4 h-4" />
                      </span>
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#F0C969] shrink-0" />
                  </button>
                ))}
              </div>
            </aside>

            {/* Right Main Column: Hero Banner + Trust Strip */}
            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {/* Hero Slider */}
              <div className="relative rounded-2xl overflow-hidden bg-[#0E0E12] min-h-[340px] sm:min-h-[368px] lg:h-[388px] shadow-2xl">
                <AnimatePresence mode="wait">
                  {currentBanner && (
                    <motion.div
                      key={currentBanner.id}
                      initial={{ opacity: 0.2 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.2 }}
                      transition={{ duration: 0.45 }}
                      className="absolute inset-0"
                    >
                      <img
                        src={currentBanner.image}
                        alt={`${currentBanner.title} ${currentBanner.highlight}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[70%_20%]"
                      />
                      {/* Smooth left scrim matching reference contrast */}
                      <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#0B0B0D]/80 to-transparent" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/55 via-transparent to-transparent" />

                      <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-9 lg:px-11 py-8 max-w-lg">
                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35 }}
                          className="text-[11px] sm:text-xs font-medium tracking-[0.28em] text-neutral-200 uppercase mb-2.5"
                        >
                          {currentBanner.kicker}
                        </motion.p>

                        <motion.h1
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.06 }}
                          className="font-display font-extrabold text-[clamp(2.6rem,4.6vw,4.1rem)] leading-[0.98] text-white tracking-tight"
                        >
                          <span className="block">{currentBanner.title}</span>
                          <span className="block text-[#F2C96B] italic mt-0.5">
                            {currentBanner.highlight}
                          </span>
                        </motion.h1>

                        <motion.p
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.12 }}
                          className="text-[13.5px] sm:text-[15px] text-neutral-200 leading-relaxed mt-3.5 max-w-[330px]"
                        >
                          {currentBanner.subtitle}
                        </motion.p>

                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.18 }}
                          className="mt-6"
                        >
                          <button
                            type="button"
                            onClick={() => navigate(currentBanner.ctaLink)}
                            className="inline-flex items-center gap-2 h-11 px-7 rounded-full bg-[#F0C969] hover:bg-[#F5D684] text-[#0B0B0D] font-display font-bold text-[14px] transition shadow-lg"
                          >
                            <span>{currentBanner.ctaText}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </motion.div>
                      </div>

                      {/* Exact Handwritten Script Tagline on right side */}
                      {currentBanner.badgeText && (
                        <div className="hidden xl:block absolute right-10 bottom-20 -rotate-3 pointer-events-none select-none text-center">
                          <div className="font-script font-bold text-[44px] leading-[0.92] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                            {currentBanner.badgeText.split('\n').map((line, i) => (
                              <span key={i} className="block">{line}</span>
                            ))}
                          </div>
                          <svg viewBox="0 0 180 18" className="w-40 h-4 -mt-1 ml-auto" fill="none">
                            <path
                              d="M6 12C54 4 120 3 174 10"
                              stroke="#F0C969"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Prev/Next Circles + 6 Dots Stacked Bottom-Right */}
                <div className="absolute right-5 bottom-4 z-20 flex flex-col items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((prev) => (prev - 1 + activeBanners.length) % Math.max(1, activeBanners.length))
                      }
                      aria-label="Previous slide"
                      className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 border border-white/50 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((prev) => (prev + 1) % Math.max(1, activeBanners.length))
                      }
                      aria-label="Next slide"
                      className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 border border-white/50 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalDots }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSlideIdx(i % Math.max(1, activeBanners.length))}
                        aria-label={`Slide ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all ${
                          i === slideIdx % Math.max(1, activeBanners.length)
                            ? 'w-2 bg-[#F0C969]'
                            : 'w-1.5 bg-white/40 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 4-Column Dark Trust Strip (Exact wording from reference) */}
              <div className="rounded-xl bg-[#18191E] border border-white/10 px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3 lg:divide-x divide-white/10 shadow-xl">
                <div className="flex items-center justify-center gap-2.5 px-2">
                  <Truck className="w-5 h-5 text-[#F0C969] shrink-0" />
                  <div className="leading-tight">
                    <p className="font-display font-bold text-white text-[13px] whitespace-nowrap">Free Shipping</p>
                    <p className="text-[11.5px] text-neutral-300 whitespace-nowrap">All Over Pakistan</p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2.5 px-2">
                  <RefreshCw className="w-5 h-5 text-[#F0C969] shrink-0" />
                  <div className="leading-tight">
                    <p className="font-display font-bold text-white text-[13px] whitespace-nowrap">Easy Returns</p>
                    <p className="text-[11.5px] text-neutral-300 whitespace-nowrap">Within 7 Days</p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2.5 px-2">
                  <ShieldCheck className="w-5 h-5 text-[#F0C969] shrink-0" />
                  <div className="leading-tight">
                    <p className="font-display font-bold text-white text-[13px] whitespace-nowrap">Secure &amp; Trusted</p>
                    <p className="text-[11.5px] text-neutral-300 whitespace-nowrap">Shopping</p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2.5 px-2">
                  <Headphones className="w-5 h-5 text-[#F0C969] shrink-0" />
                  <p className="font-display font-bold text-white text-[13px] whitespace-nowrap">
                    24/7 Customer Support
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: 5 Side-by-Side Tinted Promo Cards (Exact reference titles & subtitles) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {promoCards.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => navigate(card.to)}
                className="group relative h-[152px] rounded-2xl overflow-hidden text-left shadow-xl border border-white/10 transition-transform duration-200 hover:-translate-y-0.5"
                style={{ backgroundColor: card.bg }}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(92deg, ${card.bg}F2 0%, ${card.bg}CC 46%, rgba(0,0,0,0.06) 100%)`,
                  }}
                />
                <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-white text-[17px] leading-tight drop-shadow-sm">
                      {card.title}
                    </h3>
                    <p className="text-[12px] text-white/90 mt-1">{card.subtitle}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 w-fit px-3.5 py-1.5 rounded-full bg-white text-[#111114] text-[11px] font-bold shadow-sm group-hover:bg-[#F0C969] transition-colors">
                    <span>Shop Now</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Exact Light Best Sellers Band directly below promo cards */}
      <div className="bg-gradient-to-b from-white via-[#F6F6F8] to-[#F5F5F7]">
        {loading ? (
          <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-2 animate-pulse aspect-square border border-neutral-200" />
            ))}
          </div>
        ) : (
          <BestSellersStrip products={bestSellersOrdered} />
        )}
      </div>

      {/* Extended Storefront Collections & Categories */}
      <div className="pb-12 pt-4 space-y-14">
        {!loading && (
          <>
            <ProductCarouselSection
              title="New Arrivals"
              subtitle="Fresh seasonal drops crafted for modern Pakistani style"
              icon={<Sparkles className="w-6 h-6 text-[#C79B2D]" />}
              products={bySection('new_arrivals')}
              viewAllLink="/shop?section=new_arrivals"
            />

            <ProductCarouselSection
              title="Winter Collection"
              subtitle="Insulated puffers, wool varsity jackets, and 420 GSM fleece"
              icon={<Snowflake className="w-6 h-6 text-[#2C587C]" />}
              products={bySection('winter')}
              viewAllLink="/shop?section=winter"
            />

            <ProductCarouselSection
              title="Trending Products"
              subtitle="Most wishlisted silhouettes and accessories this week"
              icon={<TrendingUp className="w-6 h-6 text-[#1C4D2D]" />}
              products={bySection('trending')}
              viewAllLink="/shop?section=trending"
            />

            <ProductCarouselSection
              title="Special Offers"
              subtitle="Seasonal savings up to 40% off across top categories"
              icon={<Tag className="w-6 h-6 text-[#9A741B]" />}
              products={bySection('special_offers')}
              viewAllLink="/shop?section=special_offers"
            />

            <ProductCarouselSection
              title="Recommended For You"
              subtitle="Handpicked essentials matching your everyday wardrobe"
              icon={<Star className="w-6 h-6 text-[#D4AF37] fill-[#D4AF37]" />}
              products={bySection('recommended')}
              viewAllLink="/shop?section=recommended"
            />
          </>
        )}

        {/* Explore All 13 Categories Grid */}
        <section className="max-w-[1440px] mx-auto px-4 lg:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#111114]">
                Shop by Category
              </h2>
              <p className="text-sm text-neutral-500 mt-0.5">
                Browse all {categories.length} curated departments across fashion, footwear, accessories &amp; pantry
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-xs font-semibold text-[#111114] hover:text-[#9A741B] inline-flex items-center gap-1 whitespace-nowrap"
            >
              View Catalog <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/category/${cat.slug}`)}
                className="group bg-white rounded-2xl p-4 text-left border border-neutral-200/80 hover:border-[#D4AF37] shadow-xs hover:shadow-md transition-all flex flex-col gap-2"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: cat.accentColor }}
                >
                  <CategoryIcon name={cat.icon} className="w-5 h-5" />
                </div>
                <span className="font-display font-semibold text-sm text-[#111114] group-hover:text-[#9A741B] leading-snug">
                  {cat.name}
                </span>
                <span className="text-xs text-neutral-500 tabular-nums">
                  {cat.productCount ?? 0} items
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Verified Customer Reviews */}
        {reviews.length > 0 && (
          <section className="max-w-[1440px] mx-auto px-4 lg:px-6">
            <div className="bg-[#0B0B0D] rounded-3xl p-7 sm:p-10 text-white border border-white/10">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#E0B84C] font-semibold mb-1.5">
                    Customer Reviews
                  </p>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                    Trusted by Shoppers Across Pakistan
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-300">
                  <Star className="w-4 h-4 text-[#E0B84C] fill-[#E0B84C]" />
                  <span className="font-semibold text-white">4.8 / 5</span>
                  <span className="text-neutral-500">·</span>
                  <span>25K+ verified ratings</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {reviews.slice(0, 4).map((rev) => (
                  <div key={rev.id} className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 flex flex-col">
                    <div className="flex items-center gap-0.5 mb-3">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < rev.rating ? 'text-[#E0B84C] fill-[#E0B84C]' : 'text-neutral-600'
                          }`}
                        />
                      ))}
                    </div>
                    <h3 className="font-display font-semibold text-sm text-white mb-1.5">{rev.title}</h3>
                    <p className="text-xs text-neutral-300 leading-relaxed flex-1">"{rev.comment}"</p>
                    <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-neutral-400">
                      <span className="font-semibold text-neutral-200">{rev.authorName}</span> ·{' '}
                      <span className="truncate">{rev.productName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
