import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR } from '../../utils/currency';
import { ProductVisual } from './ProductVisual';

export function CartDrawer() {
  const {
    cart,
    products,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    siteContent,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const remainingForFree = Math.max(0, siteContent.freeShippingThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / Math.max(1, siteContent.freeShippingThreshold)) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs" onClick={() => setCartDrawerOpen(false)}>
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping Bag"
      >
        <div className="px-5 h-16 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#111114]" />
            <h2 className="font-display font-bold text-base text-[#111114]">
              Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-neutral-100 text-neutral-600"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-5 py-3 bg-[#F8F8FA] border-b border-neutral-200 text-xs text-neutral-700">
          <p className="mb-1.5 font-medium">
            {remainingForFree === 0
              ? 'You unlocked Free Delivery across Pakistan.'
              : `Add ${formatPKR(remainingForFree)} more for Free Delivery.`}
          </p>
          <div className="h-1.5 rounded-full bg-neutral-200 overflow-hidden">
            <div className="h-full bg-gold-gradient transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-neutral-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-6 h-6 text-neutral-400" />
              </div>
              <p className="font-display font-semibold text-neutral-900 mb-1">Your bag is empty</p>
              <p className="text-sm text-neutral-500 mb-5">Explore new arrivals, jackets, sneakers, and dry fruits.</p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 rounded-full bg-[#0B0B0D] text-[#F0C969] text-sm font-semibold"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              return (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-3.5 pb-4 border-b border-neutral-100"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate(`/product/${product.slug}`);
                    }}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0"
                  >
                    <ProductVisual
                      src={product.image}
                      alt={product.name}
                      visualKind={product.visualKind}
                      visualAccent={product.visualAccent}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartDrawerOpen(false);
                          navigate(`/product/${product.slug}`);
                        }}
                        className="text-left text-sm font-semibold text-[#111114] line-clamp-1 hover:text-[#9A741B]"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.size, item.color)}
                        className="text-neutral-400 hover:text-red-600 p-0.5"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {item.size} · {item.color}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-neutral-200 rounded-full">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-black"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-black"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#0B0B0D] tabular-nums">
                        {formatPKR(product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-[#FAFAFC] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-display font-bold text-lg text-[#0B0B0D] tabular-nums">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-neutral-500">Shipping and coupons calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="h-11 rounded-full border border-neutral-300 bg-white text-[#111114] text-sm font-semibold hover:bg-neutral-50"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="h-11 rounded-full bg-gold-gradient text-[#0B0B0D] text-sm font-bold hover:brightness-95"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
