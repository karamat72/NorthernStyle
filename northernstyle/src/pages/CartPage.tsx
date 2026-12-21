import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { ProductVisual } from '../components/common/ProductVisual';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/currency';

export function CartPage() {
  const { cart, products, cartSubtotal, siteContent, updateCartQty, removeFromCart, navigate } = useStore();

  const shippingFee =
    cartSubtotal === 0 || cartSubtotal >= siteContent.freeShippingThreshold
      ? 0
      : siteContent.standardShippingFee;

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-7 h-7 text-neutral-400" />
        </div>
        <h1 className="font-display font-bold text-2xl text-[#111114] mb-2">Your cart is empty</h1>
        <p className="text-sm text-neutral-500 mb-6">
          Discover jackets, festive kurtas, sneakers, watches, and gourmet dry fruits.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-7 py-3 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-[#111114] mb-7">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-neutral-200/80 divide-y divide-neutral-100">
          {cart.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            if (!product) return null;
            return (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="p-5 flex gap-4 sm:gap-5 items-center"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${product.slug}`)}
                  className="w-24 h-24 rounded-2xl overflow-hidden bg-neutral-100 shrink-0"
                >
                  <ProductVisual
                    src={product.image}
                    alt={product.name}
                    visualKind={product.visualKind}
                    visualAccent={product.visualAccent}
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.slug}`)}
                    className="font-display font-semibold text-base text-[#111114] hover:text-[#9A741B] text-left line-clamp-1"
                  >
                    {product.name}
                  </button>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {product.brand} · Size: {item.size} · Color: {item.color}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center border border-neutral-200 rounded-full">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-full"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-display font-bold text-base tabular-nums">
                        {formatPKR(product.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.size, item.color)}
                        className="text-neutral-400 hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="lg:col-span-4 bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#111114]">Order Summary</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#111114]">{formatPKR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Delivery Charges</span>
              <span className="tabular-nums font-medium text-[#111114]">
                {shippingFee === 0 ? 'Free' : formatPKR(shippingFee)}
              </span>
            </div>
          </div>
          <div className="border-t border-neutral-200 pt-3 flex justify-between items-baseline">
            <span className="font-semibold text-[#111114]">Estimated Total</span>
            <span className="font-display font-extrabold text-xl tabular-nums text-[#0B0B0D]">
              {formatPKR(cartSubtotal + shippingFee)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full h-12 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-95"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-xs text-center text-neutral-500">
            Have a coupon? Apply codes like NORTHERN10 or WINTER15 at checkout.
          </p>
        </aside>
      </div>
    </div>
  );
}
