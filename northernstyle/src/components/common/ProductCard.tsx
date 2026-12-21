import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types/store';
import { formatPKR } from '../../utils/currency';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { navigate, addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const wished = isInWishlist(product.id);

  return (
    <article className="group bg-white rounded-2xl overflow-hidden shadow-[0_2px_14px_rgba(17,17,20,0.06)] hover:shadow-[0_12px_28px_rgba(17,17,20,0.11)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col h-full">
      {/* Image Stage */}
      <div className="relative aspect-[4/4] bg-[#F1F1F4] overflow-hidden">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="w-full h-full block text-left"
          aria-label={`View ${product.name}`}
        >
          <ProductVisual
            src={product.image}
            alt={product.name}
            visualKind={product.visualKind}
            visualAccent={product.visualAccent}
            visualLabel={product.visualLabel}
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </button>

        {/* Discount Badge (matches reference green tag) */}
        {product.discountPercent > 0 && (
          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1C4D2D] text-white text-[11px] font-bold tracking-wide tabular-nums shadow-sm">
            -{product.discountPercent}%
          </span>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${
            wished
              ? 'bg-red-50 text-red-600'
              : 'bg-white/95 text-neutral-700 hover:text-red-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${wished ? 'fill-red-600' : ''}`} />
        </button>

        {/* Quick Actions Hover Bar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex-1 h-9 rounded-full bg-white/95 hover:bg-white text-[#111114] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md"
          >
            <Eye className="w-3.5 h-3.5" /> Quick View
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, 1, product.sizes[0], product.colors[0], true)}
            className="flex-1 h-9 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-[#F0C969] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className={`flex flex-col flex-1 ${compact ? 'p-3.5' : 'p-4'}`}>
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 mb-1">
          <span className="truncate">{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-neutral-700 font-medium">
            <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left font-display font-semibold text-[#111114] text-[14px] leading-snug line-clamp-2 hover:text-[#9A741B] transition-colors mb-3"
        >
          {product.name}
        </button>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex flex-col leading-tight">
            <span className="font-display font-bold text-[15px] text-[#0B0B0D] tabular-nums">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-[12px] text-neutral-400 line-through tabular-nums">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product, 1, product.sizes[0], product.colors[0], true)}
            className="h-8 px-3 rounded-full bg-[#111114] hover:bg-[#D4AF37] hover:text-[#0B0B0D] text-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
