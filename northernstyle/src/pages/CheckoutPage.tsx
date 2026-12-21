import { useState } from 'react';
import { Banknote, CheckCircle2, CreditCard, Lock, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../services/api';
import type { Order } from '../types/store';
import { formatPKR } from '../utils/currency';

const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Islamabad Capital Territory',
  'Balochistan',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
];

export function CheckoutPage() {
  const { user } = useAuth();
  const {
    cart,
    products,
    cartSubtotal,
    siteContent,
    paymentConfig,
    clearCart,
    setLastOrder,
    navigate,
    pushToast,
    refreshStore,
  } = useStore();

  const defaultAddr = user?.addresses.find((a) => a.isDefault) || user?.addresses[0];

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || defaultAddr?.phone || '');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [province, setProvince] = useState(defaultAddr?.province || 'Punjab');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; description: string } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display font-bold text-2xl mb-2">Nothing to checkout yet</h1>
        <p className="text-sm text-neutral-500 mb-6">Add items to your shopping bag before proceeding to checkout.</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-2.5 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm"
        >
          Shop Now
        </button>
      </div>
    );
  }

  const discount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, cartSubtotal) : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shippingFee =
    afterDiscount >= siteContent.freeShippingThreshold ? 0 : siteContent.standardShippingFee;
  const finalTotal = afterDiscount + shippingFee;

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) return;
    try {
      const res = await apiRequest<{
        valid: boolean;
        coupon: { code: string; discountAmount: number; description: string };
      }>('/api/orders/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      setAppliedCoupon(res.coupon);
      pushToast(`Coupon ${res.coupon.code} applied!`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError((err as Error).message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: {
            label: 'Delivery',
            fullName: customerName,
            phone: customerPhone,
            street,
            city,
            province,
            postalCode,
          },
          items: cart,
          couponCode: appliedCoupon?.code,
          paymentMethod,
          notes,
        }),
      });
      clearCart();
      setLastOrder(res.order);
      void refreshStore();
      pushToast(`Order ${res.order.orderNumber} confirmed!`);
      navigate('/order-confirmation');
    } catch (err) {
      pushToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-[#111114] mb-7">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Contact & Shipping */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#111114]">1. Shipping Details (Pakistan)</h2>

            {user && user.addresses.length > 0 && (
              <div className="flex flex-wrap gap-2 pb-1">
                {user.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(addr.fullName);
                      setCustomerPhone(addr.phone);
                      setStreet(addr.street);
                      setCity(addr.city);
                      setProvince(addr.province);
                      setPostalCode(addr.postalCode);
                    }}
                    className="text-xs px-3 py-1.5 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#111114] font-medium hover:bg-[#D4AF37]/20"
                  >
                    Use Saved: {addr.label} ({addr.city})
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                required
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile Number (+92 3XX XXXXXXX)"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                required
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Email Address"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37] sm:col-span-2"
              />
              <input
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="House / Street / Block / Sector Address"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37] sm:col-span-2"
              />
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City (e.g. Lahore, Karachi, Islamabad)"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
              >
                {PAKISTAN_PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <input
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Postal Code"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Delivery note (optional)"
                className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 space-y-3.5">
            <h2 className="font-display font-bold text-lg text-[#111114]">2. Payment Method</h2>
            <label
              className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                paymentMethod === 'cod'
                  ? 'border-[#D4AF37] bg-[#D4AF37]/8'
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
                className="mt-1 accent-[#0B0B0D]"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-semibold text-sm text-[#111114]">
                  <Banknote className="w-4 h-4 text-[#1C4D2D]" /> Cash on Delivery (COD)
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Pay in PKR directly to our courier rider when your parcel arrives.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-4 rounded-2xl border transition-colors ${
                paymentConfig.onlineGatewayEnabled
                  ? paymentMethod === 'online'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/8 cursor-pointer'
                    : 'border-neutral-200 hover:border-neutral-300 cursor-pointer'
                  : 'border-neutral-200 bg-neutral-50 opacity-70 cursor-not-allowed'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                disabled={!paymentConfig.onlineGatewayEnabled}
                checked={paymentMethod === 'online'}
                onChange={() => setPaymentMethod('online')}
                className="mt-1 accent-[#0B0B0D]"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-semibold text-sm text-[#111114]">
                  <CreditCard className="w-4 h-4 text-[#9A741B]" /> Online Card / JazzCash / EasyPaisa
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {paymentConfig.onlineGatewayEnabled
                    ? 'Complete payment via our configured online merchant gateway.'
                    : 'Online gateway is configurable in server environment (.env) using PAYMENT_GATEWAY_ENABLED=true.'}
                </p>
              </div>
            </label>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 space-y-5 sticky top-28">
          <h2 className="font-display font-bold text-lg text-[#111114]">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => {
              const p = products.find((prod) => prod.id === item.productId);
              if (!p) return null;
              return (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#111114] truncate">{p.name}</p>
                    <p className="text-xs text-neutral-500">
                      Qty {item.quantity} · {item.size} · {item.color}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums shrink-0">{formatPKR(p.price * item.quantity)}</span>
                </div>
              );
            })}
          </div>

          {/* Coupon Code */}
          <div className="border-t border-neutral-200 pt-4">
            <label className="text-xs font-semibold text-neutral-700 inline-flex items-center gap-1.5 mb-2">
              <Tag className="w-3.5 h-3.5 text-[#9A741B]" /> Promo / Coupon Code
            </label>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. NORTHERN10"
                className="flex-1 h-10 px-3 rounded-xl border border-neutral-200 text-sm uppercase focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="h-10 px-4 rounded-xl bg-[#0B0B0D] text-[#F0C969] text-xs font-semibold hover:bg-[#1E1E24]"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-xs text-red-600 mt-1.5">{couponError}</p>}
            {appliedCoupon && (
              <p className="text-xs text-emerald-700 font-medium mt-1.5 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {appliedCoupon.code} applied ({appliedCoupon.description})
              </p>
            )}
          </div>

          <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPKR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="tabular-nums">-{formatPKR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span className="tabular-nums">{shippingFee === 0 ? 'Free' : formatPKR(shippingFee)}</span>
            </div>
            <div className="border-t border-neutral-200 pt-3 flex justify-between items-baseline">
              <span className="font-bold text-[#111114]">Total Payable</span>
              <span className="font-display font-extrabold text-2xl tabular-nums text-[#0B0B0D]">
                {formatPKR(finalTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-full bg-gold-gradient text-[#0B0B0D] font-display font-bold text-sm hover:brightness-95 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>{submitting ? 'Confirming Order...' : `Place Order (${formatPKR(finalTotal)})`}</span>
          </button>
        </aside>
      </form>
    </div>
  );
}
