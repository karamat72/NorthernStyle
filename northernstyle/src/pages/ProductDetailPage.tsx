import { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/common/ProductCard';
import { ProductVisual } from '../components/common/ProductVisual';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../services/api';
import type { Product, Review } from '../types/store';
import { formatDate, formatPKR } from '../utils/currency';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { user } = useAuth();
  const { navigate, addToCart, toggleWishlist, isInWishlist, pushToast, siteContent } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

  const [reviewForm, setReviewForm] = useState({
    authorName: user?.name || '',
    rating: 5,
    title: '',
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiRequest<{ product: Product; reviews: Review[]; related: Product[] }>(
          `/api/products/${encodeURIComponent(slug)}`,
        );
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews);
        setRelated(res.related);
        setSelectedSize(res.product.sizes[0] || 'Standard');
        setSelectedColor(res.product.colors[0] || 'Classic');
        setQty(1);
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const res = await apiRequest<{ review: Review; rating: number; reviewCount: number }>(
        `/api/products/${encodeURIComponent(product.id)}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify(reviewForm),
        },
      );
      setReviews((prev) => [res.review, ...prev]);
      setProduct((prev) =>
        prev ? { ...prev, rating: res.rating, reviewCount: res.reviewCount } : prev,
      );
      setReviewForm({ authorName: user?.name || '', rating: 5, title: '', comment: '' });
      pushToast('Thank you! Your review has been published.');
    } catch (err) {
      pushToast((err as Error).message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square rounded-3xl bg-neutral-200" />
          <div className="space-y-4">
            <div className="h-6 bg-neutral-200 rounded w-1/3" />
            <div className="h-10 bg-neutral-200 rounded w-3/4" />
            <div className="h-24 bg-neutral-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display font-bold text-2xl mb-2">Product not found</h1>
        <p className="text-sm text-neutral-500 mb-6">This item may have been moved or sold out.</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-2.5 rounded-full bg-[#0B0B0D] text-[#F0C969] text-sm font-semibold"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const wished = isInWishlist(product.id);
  const savings = Math.max(0, product.originalPrice - product.price);

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-neutral-500 flex-wrap">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#111114]">Home</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button
          type="button"
          onClick={() => navigate(`/category/${product.categorySlug}`)}
          className="hover:text-[#111114]"
        >
          {product.categoryName}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111114] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="aspect-square rounded-3xl overflow-hidden bg-white shadow-sm border border-neutral-200/80 relative">
            <ProductVisual
              src={product.image}
              alt={product.name}
              visualKind={product.visualKind}
              visualAccent={product.visualAccent}
              visualLabel={product.visualLabel}
            />
            {product.discountPercent > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#1C4D2D] text-white text-xs font-bold tabular-nums">
                -{product.discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-neutral-200/80 space-y-6">
          <div>
            <p className="text-xs text-neutral-500 font-medium mb-1">
              {product.brand} · SKU: {product.sku}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#111114] leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mt-3 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-[#111114]">
                <Star className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-neutral-300">·</span>
              <span className="text-neutral-600">{product.reviewCount} reviews</span>
              <span className="text-neutral-300">·</span>
              <span className={product.stock > 0 ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="p-4 rounded-2xl bg-[#F8F8FA] border border-neutral-200/80 flex flex-wrap items-baseline gap-3">
            <span className="font-display font-extrabold text-3xl text-[#0B0B0D] tabular-nums">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-base text-neutral-400 line-through tabular-nums">
                  {formatPKR(product.originalPrice)}
                </span>
                <span className="text-xs font-bold text-[#1C4D2D]">
                  You save {formatPKR(savings)}
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-neutral-700 leading-relaxed">{product.description}</p>

          {/* Size & Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Select Size / Weight
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[44px] h-10 px-3 rounded-xl text-xs font-semibold border transition-colors ${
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

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Select Color / Finish
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-medium border transition-colors ${
                      selectedColor === color
                        ? 'border-[#D4AF37] bg-[#D4AF37]/12 text-[#111114] font-semibold'
                        : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                    }`}
                  >
                    {selectedColor === color && <Check className="w-3.5 h-3.5 text-[#9A741B]" />}
                    {color}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-neutral-300 rounded-full h-12 px-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-semibold text-sm tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, qty, selectedSize, selectedColor, true)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[160px] h-12 rounded-full bg-gold-gradient text-[#0B0B0D] font-display font-bold text-sm flex items-center justify-center gap-2 hover:brightness-95 disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>

            <button
              type="button"
              onClick={() => {
                addToCart(product, qty, selectedSize, selectedColor, false);
                navigate('/checkout');
              }}
              disabled={product.stock <= 0}
              className="h-12 px-6 rounded-full bg-[#0B0B0D] text-white font-semibold text-sm hover:bg-[#22222A] disabled:opacity-50"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Save to wishlist"
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                wished ? 'border-red-200 bg-red-50 text-red-600' : 'border-neutral-300 text-neutral-700 hover:border-red-300'
              }`}
            >
              <Heart className={`w-5 h-5 ${wished ? 'fill-red-600' : ''}`} />
            </button>
          </div>

          {/* Highlights */}
          {product.highlights.length > 0 && (
            <div className="border-t border-neutral-200 pt-5">
              <h2 className="font-display font-semibold text-sm text-[#111114] mb-3">Key Highlights</h2>
              <ul className="space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-neutral-700">
                    <Check className="w-4 h-4 text-[#1C4D2D] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Delivery Promises */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-neutral-200 pt-5 text-xs text-neutral-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#9A741B] shrink-0" />
              <span>Free delivery over {formatPKR(siteContent.freeShippingThreshold)}</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#9A741B] shrink-0" />
              <span>7-day easy returns</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#9A741B] shrink-0" />
              <span>Cash on Delivery ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 h-fit">
          <h2 className="font-display font-bold text-lg text-[#111114] mb-1">Write a Review</h2>
          <p className="text-xs text-neutral-500 mb-5">Share your fit, quality, and delivery experience.</p>
          <form onSubmit={handleReviewSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                    className="p-1"
                    aria-label={`${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewForm.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-neutral-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              required
              value={reviewForm.authorName}
              onChange={(e) => setReviewForm((f) => ({ ...f, authorName: e.target.value }))}
              placeholder="Your name"
              className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            <input
              type="text"
              required
              value={reviewForm.title}
              onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Review headline"
              className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            <textarea
              required
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              placeholder="Tell other customers about this product..."
              className="w-full p-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full h-11 rounded-full bg-[#0B0B0D] text-[#F0C969] font-semibold text-sm hover:bg-[#1E1E24] disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#111114]">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-neutral-200/80 text-sm text-neutral-500">
              No reviews yet. Be the first to review this product.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl p-5 border border-neutral-200/80">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-neutral-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-neutral-400">{formatDate(rev.createdAt)}</span>
                </div>
                <h3 className="font-display font-semibold text-sm text-[#111114]">{rev.title}</h3>
                <p className="text-sm text-neutral-600 mt-1 leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-neutral-500 mt-3">
                  {rev.authorName}
                  {rev.verifiedPurchase && <span className="text-emerald-700 font-medium"> · Verified Purchase</span>}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-xl text-[#111114] mb-5">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
