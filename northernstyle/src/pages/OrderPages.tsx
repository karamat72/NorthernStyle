import { useEffect, useState } from 'react';
import { CheckCircle2, Package, Search, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../services/api';
import type { Order, OrderStatus } from '../types/store';
import { formatDate, formatPKR } from '../utils/currency';

export function OrderConfirmationPage() {
  const { lastOrder, navigate } = useStore();

  if (!lastOrder) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display font-bold text-2xl mb-2">No recent order found</h1>
        <p className="text-sm text-neutral-500 mb-6">Track an existing shipment or browse the catalog.</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/track-order')}
            className="px-5 py-2.5 rounded-full border border-neutral-300 text-sm font-semibold"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 rounded-full bg-gold-gradient text-[#0B0B0D] text-sm font-bold"
          >
            Shop Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-8 border border-neutral-200/80 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A741B]">Order Confirmed</p>
          <h1 className="font-display font-bold text-3xl text-[#111114]">
            Thank you, {lastOrder.customerName.split(' ')[0]}!
          </h1>
          <p className="text-sm text-neutral-600">
            Your order <span className="font-bold text-[#111114]">{lastOrder.orderNumber}</span> has been confirmed and is preparing for dispatch.
          </p>
        </div>

        <div className="rounded-2xl bg-[#F8F8FA] p-5 space-y-3 text-sm border border-neutral-200/70">
          <div className="flex justify-between">
            <span className="text-neutral-500">Order Number</span>
            <span className="font-bold tabular-nums">{lastOrder.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Payment Method</span>
            <span className="font-semibold">
              {lastOrder.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Online Payment'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Delivering To</span>
            <span className="font-medium text-right">
              {lastOrder.shippingAddress.city}, {lastOrder.shippingAddress.province}
            </span>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-2.5">
            <span className="font-bold">Total Amount</span>
            <span className="font-display font-extrabold text-lg tabular-nums">
              {formatPKR(lastOrder.totalAmount)}
            </span>
          </div>
        </div>

        <div className="divide-y divide-neutral-100 text-sm">
          {lastOrder.items.map((item, idx) => (
            <div key={idx} className="py-2.5 flex justify-between gap-2">
              <div>
                <p className="font-medium text-[#111114]">{item.name}</p>
                <p className="text-xs text-neutral-500">
                  {item.size} · {item.color} · Qty {item.quantity}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{formatPKR(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => navigate(`/track-order?number=${encodeURIComponent(lastOrder.orderNumber)}`)}
            className="px-6 py-2.5 rounded-full bg-[#0B0B0D] text-[#F0C969] text-sm font-semibold"
          >
            Track Shipment
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-2.5 rounded-full border border-neutral-300 text-sm font-semibold"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

interface TrackedOrder {
  orderNumber: string;
  status: OrderStatus;
  city: string;
  province: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: 'cod' | 'online';
  paymentStatus: string;
  createdAt: string;
  timeline: Array<{ status: string; note: string; timestamp: string }>;
  items: Array<{ name: string; size: string; color: string; quantity: number; lineTotal: number }>;
}

const STEPS: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export function OrderTrackingPage({ initialNumber = '' }: { initialNumber?: string }) {
  const [trackingCode, setTrackingCode] = useState(initialNumber || '');
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLookup = async (code: string) => {
    const clean = code.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await apiRequest<{ order: TrackedOrder }>(
        `/api/orders/track/${encodeURIComponent(clean)}`,
      );
      setResult(res.order);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialNumber) void performLookup(initialNumber);
  }, [initialNumber]);

  const activeIdx = result ? STEPS.indexOf(result.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A741B]">Live Shipment Lookup</p>
        <h1 className="font-display font-bold text-3xl text-[#111114]">Track Your Order</h1>
        <p className="text-sm text-neutral-500">Enter your NORTHERNSTYLE order number (e.g. NS-1001, NS-1002, NS-1003).</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void performLookup(trackingCode);
        }}
        className="flex gap-2.5 bg-white p-2 rounded-full shadow-sm border border-neutral-200 max-w-xl mx-auto"
      >
        <input
          value={trackingCode}
          onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
          placeholder="Enter Order Number (NS-1002)"
          className="flex-1 h-11 pl-4 text-sm uppercase focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm inline-flex items-center gap-1.5"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? 'Checking...' : 'Track'}</span>
        </button>
      </form>

      {error && (
        <div className="max-w-xl mx-auto rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 text-center">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-neutral-200 pb-5">
            <div>
              <p className="text-xs text-neutral-500">Tracking Number</p>
              <h2 className="font-display font-bold text-2xl tabular-nums">{result.orderNumber}</h2>
              <p className="text-xs text-neutral-500 mt-1">
                Placed {formatDate(result.createdAt)} · Destination: {result.city}, {result.province}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-full bg-[#0B0B0D] text-[#F0C969] text-xs font-semibold uppercase tracking-wide">
                {result.status}
              </span>
              <p className="font-display font-bold text-lg mt-2 tabular-nums">
                {formatPKR(result.totalAmount)}
              </p>
            </div>
          </div>

          {result.status !== 'cancelled' && (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STEPS.map((step, i) => {
                const done = i <= activeIdx;
                return (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        done ? 'bg-gold-gradient text-[#0B0B0D]' : 'bg-neutral-100 text-neutral-400'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <span className={`text-[11px] capitalize font-medium ${done ? 'text-[#111114]' : 'text-neutral-400'}`}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3 border-t border-neutral-200 pt-5">
            <h3 className="font-display font-semibold text-sm flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#9A741B]" /> Shipment Updates
            </h3>
            {result.timeline.map((ev, i) => (
              <div key={i} className="flex justify-between gap-4 text-xs border-b border-neutral-100 pb-2.5 last:border-0">
                <div>
                  <span className="font-semibold capitalize text-[#111114]">{ev.status}</span>
                  <span className="text-neutral-500"> — {ev.note}</span>
                </div>
                <span className="text-neutral-400 shrink-0 tabular-nums">{formatDate(ev.timestamp)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-200 pt-5 space-y-2 text-sm">
            <h3 className="font-display font-semibold text-sm mb-2">Package Contents ({result.itemCount} items)</h3>
            {result.items.map((item, i) => (
              <div key={i} className="flex justify-between text-neutral-700">
                <span>
                  {item.name} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <span className="tabular-nums font-medium">{formatPKR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function MyOrdersPage() {
  const { user, token } = useAuth();
  const { navigate } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest<{ orders: Order[] }>('/api/orders/my-orders')
      .then((res) => setOrders(res.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <Package className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
        <h1 className="font-display font-bold text-2xl mb-2">Sign in to view your orders</h1>
        <p className="text-sm text-neutral-500 mb-6">Access order history, delivery statuses, and invoices.</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-6 py-2.5 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate('/track-order')}
            className="px-6 py-2.5 rounded-full border border-neutral-300 text-sm font-semibold"
          >
            Track by Order #
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-[#111114]">My Orders</h1>
        <p className="text-sm text-neutral-500 mt-1">Order history linked to {user.email}</p>
      </div>

      {loading ? (
        <div className="h-32 rounded-2xl bg-white animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-neutral-200">
          <p className="font-display font-semibold text-lg mb-1">No orders placed yet</p>
          <p className="text-sm text-neutral-500 mb-5">Your completed orders will appear here automatically.</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-2.5 rounded-full bg-[#0B0B0D] text-[#F0C969] text-sm font-semibold"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl p-5 border border-neutral-200/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-base tabular-nums">{order.orderNumber}</p>
                  <p className="text-xs text-neutral-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full bg-neutral-100 text-[#111114]">
                    {order.status}
                  </span>
                  <span className="font-display font-bold tabular-nums">{formatPKR(order.totalAmount)}</span>
                  <button
                    type="button"
                    onClick={() => navigate(`/track-order?number=${encodeURIComponent(order.orderNumber)}`)}
                    className="text-xs font-semibold text-[#9A741B] hover:underline"
                  >
                    Track
                  </button>
                </div>
              </div>
              <div className="text-xs text-neutral-600 border-t border-neutral-100 pt-2.5">
                {order.items.map((i) => `${i.name} (×${i.quantity})`).join(' · ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
