import { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/common/ProductCard';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../services/api';
import type { Product } from '../types/store';

interface CatalogPageProps {
  categorySlug?: string;
  initialSearch?: string;
  initialSection?: string;
}

const SECTION_LABELS: Record<string, string> = {
  best_sellers: 'Best Sellers',
  new_arrivals: 'New Arrivals',
  trending: 'Trending Products',
  winter: 'Winter Collection',
  recommended: 'Recommended For You',
  special_offers: 'Special Offers',
};

export function CatalogPage({ categorySlug, initialSearch = '', initialSection = '' }: CatalogPageProps) {
  const { categories, navigate } = useStore();

  const [items, setItems] = useState<Product[]>([]);
  const [facets, setFacets] = useState<{ brands: string[]; sizes: string[]; colors: string[] }>({
    brands: [],
    sizes: [],
    colors: [],
  });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(initialSearch);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (categorySlug && categorySlug !== 'all') params.set('category', categorySlug);
      if (initialSection) params.set('section', initialSection);
      if (search.trim()) params.set('search', search.trim());
      if (selectedBrands.length > 0) params.set('brand', selectedBrands.join(','));
      if (selectedSize) params.set('size', selectedSize);
      if (selectedColor) params.set('color', selectedColor);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);

      try {
        const res = await apiRequest<{
          products: Product[];
          facets: { brands: string[]; sizes: string[]; colors: string[] };
        }>(`/api/products?${params.toString()}`);
        if (!active) return;
        setItems(res.products);
        setFacets(res.facets);
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [categorySlug, initialSection, search, selectedBrands, selectedSize, selectedColor, minPrice, maxPrice, sort]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug),
    [categories, categorySlug],
  );

  const pageTitle = activeCategory
    ? activeCategory.name
    : initialSection && SECTION_LABELS[initialSection]
      ? SECTION_LABELS[initialSection]
      : search
        ? `Results for "${search}"`
        : 'All Products';

  const resetFilters = () => {
    setSearch('');
    setSelectedBrands([]);
    setSelectedSize('');
    setSelectedColor('');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    navigate('/shop');
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  };

  const filterSidebar = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-display font-bold text-sm text-[#111114]">
          <SlidersHorizontal className="w-4 h-4 text-[#9A741B]" /> Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-[#111114]"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Categories */}
      <div className="border-t border-neutral-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Categories</h3>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
              !categorySlug ? 'bg-[#0B0B0D] text-[#F0C969] font-semibold' : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setMobileFiltersOpen(false);
                navigate(`/category/${cat.slug}`);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm flex items-center justify-between transition-colors ${
                categorySlug === cat.slug
                  ? 'bg-[#0B0B0D] text-[#F0C969] font-semibold'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-xs opacity-60 tabular-nums">{cat.productCount ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range (PKR) */}
      <div className="border-t border-neutral-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Price Range (PKR)</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min Rs."
            className="h-9 px-2.5 rounded-lg border border-neutral-200 text-xs focus:outline-none focus:border-[#D4AF37]"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Rs."
            className="h-9 px-2.5 rounded-lg border border-neutral-200 text-xs focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {/* Brands */}
      {facets.brands.length > 0 && (
        <div className="border-t border-neutral-200 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Brand</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {facets.brands.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="rounded border-neutral-300 accent-[#0B0B0D]"
                />
                <span className="truncate">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Sizes */}
      {facets.sizes.length > 0 && (
        <div className="border-t border-neutral-200 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Size</h3>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.slice(0, 14).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize((prev) => (prev === sz ? '' : sz))}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  selectedSize === sz
                    ? 'bg-[#0B0B0D] text-[#F0C969] border-[#0B0B0D]'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Colors */}
      {facets.colors.length > 0 && (
        <div className="border-t border-neutral-200 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Color</h3>
          <div className="flex flex-wrap gap-1.5">
            {facets.colors.slice(0, 12).map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setSelectedColor((prev) => (prev === col ? '' : col))}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  selectedColor === col
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#111114]'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                }`}
              >
                {col}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8">
      {/* Banner Header */}
      <div className="rounded-3xl bg-[#0B0B0D] text-white px-6 sm:px-8 py-8 mb-8 border border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#E0B84C] tracking-[0.16em] uppercase font-semibold mb-1">
            NORTHERNSTYLE Catalog
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-4xl">{pageTitle}</h1>
          <p className="text-sm text-neutral-400 mt-1.5 max-w-xl">
            {activeCategory?.description ||
              'Explore authentic winter wear, tailored clothing, footwear, accessories, and northern dry fruits with nationwide Cash on Delivery.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter in results..."
              className="h-10 pl-9 pr-3 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#D4AF37] w-48 sm:w-56"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="h-10 px-3 rounded-full bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="featured" className="text-black">Featured</option>
            <option value="price_asc" className="text-black">Price: Low to High</option>
            <option value="price_desc" className="text-black">Price: High to Low</option>
            <option value="rating" className="text-black">Highest Rated</option>
            <option value="discount" className="text-black">Biggest Discount</option>
            <option value="newest" className="text-black">Newest First</option>
          </select>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="flex gap-7 items-start">
        <aside className="hidden lg:block w-64 shrink-0 bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/80 sticky top-28">
          {filterSidebar}
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-neutral-600 tabular-nums">
              Showing <span className="font-semibold text-[#111114]">{items.length}</span> products
            </p>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-neutral-200 text-xs font-semibold text-[#111114]"
            >
              <Filter className="w-3.5 h-3.5" /> Filters
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-3 animate-pulse space-y-3">
                  <div className="aspect-square bg-neutral-200 rounded-xl" />
                  <div className="h-4 bg-neutral-200 rounded w-3/4" />
                  <div className="h-4 bg-neutral-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-neutral-200">
              <h2 className="font-display font-bold text-lg text-[#111114] mb-1">No matching products found</h2>
              <p className="text-sm text-neutral-500 mb-5">Try adjusting your price range, size, brand, or search query.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-[#0B0B0D] text-[#F0C969] text-sm font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex justify-end lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-w-xs bg-white h-full overflow-y-auto p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-neutral-200">
              <span className="font-display font-bold text-base">Filter Catalog</span>
              <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
