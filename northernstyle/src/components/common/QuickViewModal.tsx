import { useState, useEffect } from 'react';
import { Check, Heart, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR } from '../../utils/currency';
import { ProductVisual } from './ProductVisual';

export function QuickViewModal() {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    navigate,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'Standard');
      setSelectedColor(product.colors[0] || 'Classic');
    }
  }, [product]);

  if (!product) return null;
  const wished = isInWishlist(product.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="relative w-full max-w-3xl rounded-3xl bg-white overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 text-neutral-800 hover:bg-black hover:text-white flex items-center justify-center shadow-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-square md:aspect-auto md:min-h-[420px] bg-[#F1F1F4]">
          <ProductVisual
            src={product.image}
            alt={product.name}
            visualKind={product.visualKind}
            visualAccent={product.visualAccent}
            visualLabel={product.visualLabel}
          />
        </div>

        <div className="p-6 sm:p-7 flex flex-col">
          <p className="text-xs text-neutral-500 mb-1">
            {product.brand} · {product.categoryName}
          </p>
          <h2 className="font-display font-bold text-xl text-[#111114] leading-snug mb-2">
            {product.name}
          </h2>

          <div className="flex items-center gap-2 text-xs text-neutral-600 mb-4">
            <span className="inline-flex items-center gap-1 font-semibold text-[#111114]">
              <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
              {product.rating.toFixed(1)}
            </span>
            <span>·</span>
            <span>{product.reviewCount} reviews</span>
            <span>·</span>
            <span className={product.stock > 0 ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-2.5 mb-4">
            <span className="font-display font-bold text-2xl text-[#0B0B0D] tabular-nums">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-sm text-neutral-400 line-through tabular-nums">
                {formatPKR(product.originalPrice)}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="text-xs font-semibold text-[#1C4D2D]">
                Save {product.discountPercent}%
              </span>
            )}
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed mb-5 line-clamp-3">
            {product.description}
          </p>

          {/* Size Selector */}
          <div className="mb-4">
            <span className="block text-xs font-semibold text-neutral-700 mb-2">Size / Option</span>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedSize === size
                      ? 'bg-[#0B0B0D] text-[#F0C969] border-[#0B0B0D]'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div className="mb-6">
            <span className="block text-xs font-semibold text-neutral-700 mb-2">Color</span>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selectedColor === color
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#111114]'
                      : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                  }`}
                >
                  {selectedColor === color && <Check className="w-3 h-3 text-[#9A741B]" />}
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-2.5">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  addToCart(product, 1, selectedSize, selectedColor, true);
                  setQuickViewProduct(null);
                }}
                className="flex-1 h-11 rounded-full bg-gold-gradient text-[#0B0B0D] font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-95 transition"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Bag
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
                  wished ? 'border-red-200 bg-red-50 text-red-600' : 'border-neutral-200 text-neutral-700 hover:border-red-300'
                }`}
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-red-600' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setQuickViewProduct(null);
                navigate(`/product/${product.slug}`);
              }}
              className="w-full py-2 text-xs font-semibold text-neutral-600 hover:text-[#111114] underline underline-offset-4"
            >
              View Full Product Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
