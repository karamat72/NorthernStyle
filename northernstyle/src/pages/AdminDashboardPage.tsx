import { useCallback, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';
import {
  BarChart3,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Settings,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../services/api';
import type {
  Banner,
  ContactMessage,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  SiteContent,
  User,
} from '../types/store';
import { formatDate, formatPKR } from '../utils/currency';
import { AuthPage } from './AuthPage';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'banners'
  | 'reviews'
  | 'content'
  | 'messages';

interface AnalyticsData {
  metrics: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    lowStockCount: number;
    avgOrderValue: number;
    pendingOrders: number;
  };
  revenueSeries: Array<{ label: string; revenue: number; orders: number }>;
  categoryRevenue: Array<{ name: string; revenue: number }>;
  integrations: { database: string; imageStorage: string };
  recentOrders: Order[];
}

const EMPTY_BANNER_FORM = {
  kicker: 'NEW SEASON',
  title: '',
  highlight: '',
  subtitle: '',
  ctaText: 'Shop Now',
  ctaLink: '/shop',
  badgeText: 'Limited Drop',
  image: '',
  order: '',
};

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

export function AdminDashboardPage() {
  const { user, token } = useAuth();
  const { categories, products, refreshStore, pushToast, navigate } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Array<User & { orderCount: number; totalSpent: number }>>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Product Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    brand: 'NorthernStyle Studio',
    categorySlug: 'jackets-hoodies',
    description: '',
    originalPrice: '9999',
    price: '7499',
    stock: '25',
    sizes: 'S, M, L, XL',
    colors: 'Obsidian Black',
    image: '',
    isFeatured: true,
    sections: ['new_arrivals'] as Product['sections'],
  });
  const [uploading, setUploading] = useState(false);

  // Category Form
  const [catForm, setCatForm] = useState({ name: '', description: '', icon: 'Tag', accentColor: '#2B2E35' });

  // Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    type: 'percent' as 'percent' | 'fixed',
    value: '10',
    minOrderAmount: '2000',
    expiresAt: '2027-12-31',
  });

  // Banner Form
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState(EMPTY_BANNER_FORM);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [bannerSaving, setBannerSaving] = useState(false);

  // Content CMS Form
  const [contentForm, setContentForm] = useState<Partial<SiteContent>>({});

  const isAdmin = Boolean(user && user.role === 'admin' && token);

  const loadTabData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [aRes, oRes, cRes, cpRes, bRes, rRes, mRes] = await Promise.all([
        apiRequest<AnalyticsData>('/api/admin/analytics'),
        apiRequest<{ orders: Order[] }>('/api/admin/orders'),
        apiRequest<{ customers: Array<User & { orderCount: number; totalSpent: number }> }>('/api/admin/customers'),
        apiRequest<{ coupons: Coupon[] }>('/api/admin/coupons'),
        apiRequest<{ banners: Banner[] }>('/api/admin/banners'),
        apiRequest<{ reviews: Review[] }>('/api/admin/reviews'),
        apiRequest<{ messages: ContactMessage[] }>('/api/admin/messages'),
      ]);
      setAnalytics(aRes);
      setOrders(oRes.orders);
      setCustomers(cRes.customers);
      setCoupons(cpRes.coupons);
      setBanners(bRes.banners);
      setReviews(rRes.reviews);
      setMessages(mRes.messages);
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  }, [isAdmin, pushToast]);

  useEffect(() => {
    void loadTabData();
  }, [loadTabData]);

  useEffect(() => {
    if (isAdmin && tab === 'content') {
      apiRequest<{ siteContent: SiteContent }>('/api/content/home')
        .then((res) => setContentForm(res.siteContent))
        .catch(() => {});
    }
  }, [isAdmin, tab]);

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A741B]">
            Authorized Administrators Only
          </p>
          <h1 className="font-display font-bold text-2xl text-[#111114] mt-1">
            NORTHERNSTYLE Admin Portal
          </h1>
        </div>
        <AuthPage mode="admin-setup" />
      </div>
    );
  }

  // Shared by the product and banner forms. Returns null when the upload did not succeed.
  const uploadImage = async (file: File): Promise<string | null> => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      pushToast('Only PNG, JPG or WebP images are allowed.', 'error');
      return null;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      pushToast('Image must be smaller than 4 MB.', 'error');
      return null;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await apiRequest<{ url: string; provider: string }>('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      pushToast(`Image uploaded (${res.provider}).`);
      return res.url;
    } catch (err) {
      pushToast((err as Error).message, 'error');
      return null;
    }
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file);
    if (url) setProductForm((prev) => ({ ...prev, image: url }));
    setUploading(false);
  };

  const handleBannerImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBannerUploading(true);
    const url = await uploadImage(file);
    if (url) setBannerForm((prev) => ({ ...prev, image: url }));
    setBannerUploading(false);
  };

  // Runs a row action, then reloads the data and reports any error.
  const runAction = async (action: () => Promise<unknown>, successMessage: string) => {
    try {
      await action();
      pushToast(successMessage, 'info');
      await Promise.all([refreshStore(), loadTabData()]);
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  const resetBannerForm = () => {
    setEditingBannerId(null);
    setBannerForm(EMPTY_BANNER_FORM);
  };

  const startBannerEdit = (b: Banner) => {
    setEditingBannerId(b.id);
    setBannerForm({
      kicker: b.kicker ?? '',
      title: b.title ?? '',
      highlight: b.highlight ?? '',
      subtitle: b.subtitle ?? '',
      ctaText: b.ctaText ?? '',
      ctaLink: b.ctaLink ?? '',
      badgeText: b.badgeText ?? '',
      image: b.image ?? '',
      order: String(b.order ?? ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bannerSaving || bannerUploading) return;
    if (!bannerForm.image) {
      pushToast('Please choose a banner image first.', 'error');
      return;
    }

    const original = banners.find((b) => b.id === editingBannerId);
    const nextOrder = Math.max(0, ...banners.map((b) => Number(b.order) || 0)) + 1;

    setBannerSaving(true);
    try {
      const payload = {
        ...bannerForm,
        order: bannerForm.order === '' ? (original?.order ?? nextOrder) : Number(bannerForm.order),
      };
      if (editingBannerId) {
        await apiRequest(`/api/admin/banners/${editingBannerId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        pushToast('Banner updated.');
      } else {
        await apiRequest('/api/admin/banners', {
          method: 'POST',
          body: JSON.stringify({ ...payload, active: true }),
        });
        pushToast('Banner added.');
      }
      resetBannerForm();
      await Promise.all([refreshStore(), loadTabData()]);
    } catch (err) {
      pushToast((err as Error).message, 'error');
    } finally {
      setBannerSaving(false);
    }
  };

  const resetProductForm = () => {
    setEditingId(null);
    setProductForm({
      name: '',
      brand: 'NorthernStyle Studio',
      categorySlug: categories[0]?.slug || 'jackets-hoodies',
      description: '',
      originalPrice: '9999',
      price: '7499',
      stock: '25',
      sizes: 'S, M, L, XL',
      colors: 'Obsidian Black',
      image: '',
      isFeatured: true,
      sections: ['new_arrivals'],
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      brand: productForm.brand,
      categorySlug: productForm.categorySlug,
      description: productForm.description,
      originalPrice: Number(productForm.originalPrice),
      price: Number(productForm.price),
      stock: Number(productForm.stock),
      sizes: productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: productForm.colors.split(',').map((s) => s.trim()).filter(Boolean),
      image: productForm.image,
      isFeatured: productForm.isFeatured,
      sections: productForm.sections,
    };

    try {
      if (editingId) {
        await apiRequest(`/api/admin/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        pushToast('Product updated.');
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        pushToast('Product added to catalog.');
      }
      resetProductForm();
      await Promise.all([refreshStore(), loadTabData()]);
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' });
      pushToast('Product deleted.', 'info');
      await Promise.all([refreshStore(), loadTabData()]);
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await apiRequest(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      pushToast(`Order marked ${status}.`);
      await loadTabData();
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
    { id: 'banners', label: 'Hero Banners', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'content', label: 'Site Content', icon: <Settings className="w-4 h-4" /> },
    { id: 'messages', label: 'Inquiries', icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Obsidian Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 bg-[#0B0B0D] text-white rounded-3xl p-4 border border-white/10 lg:sticky lg:top-28">
          <div className="px-3 py-2 mb-3 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-bold text-sm">
              <LayoutDashboard className="w-4 h-4 text-[#E0B84C]" /> Admin Panel
            </div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-[11px] text-[#E0B84C] hover:underline"
            >
              Storefront
            </button>
          </div>
          <nav className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-1 gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-gold-gradient text-[#0B0B0D] font-bold'
                    : 'text-neutral-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {tab === 'overview' && analytics && (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: 'Total Sales', value: formatPKR(analytics.metrics.totalSales), note: `${analytics.metrics.totalOrders} orders recorded` },
                  { label: 'Avg Order Value', value: formatPKR(analytics.metrics.avgOrderValue), note: `${analytics.metrics.pendingOrders} active shipments` },
                  { label: 'Customers', value: String(analytics.metrics.totalCustomers), note: 'Registered & checkout emails' },
                  { label: 'Catalog SKUs', value: String(analytics.metrics.totalProducts), note: `${analytics.metrics.lowStockCount} low stock alerts` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-neutral-200/80 shadow-xs">
                    <p className="text-xs font-medium text-neutral-500">{kpi.label}</p>
                    <p className="font-display font-extrabold text-2xl text-[#0B0B0D] mt-1 tabular-nums">{kpi.value}</p>
                    <p className="text-[11px] text-neutral-400 mt-1">{kpi.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-neutral-200/80">
                  <h2 className="font-display font-bold text-base mb-4">Revenue Trend (PKR)</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.revenueSeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(val) => formatPKR(Number(val))} />
                        <Area type="monotone" dataKey="revenue" stroke="#B89028" fill="#D4AF37" fillOpacity={0.22} strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-neutral-200/80">
                  <h2 className="font-display font-bold text-base mb-4">Revenue by Category</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.categoryRevenue}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(val) => formatPKR(Number(val))} />
                        <Bar dataKey="revenue" fill="#111114" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-neutral-200/80">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="font-display font-bold text-base">Recent Orders</h2>
                  <span className="text-xs text-neutral-500">
                    DB: {analytics.integrations.database} · Images: {analytics.integrations.imageStorage}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs text-neutral-500 border-b border-neutral-200 text-left">
                      <tr>
                        <th className="py-2 pr-4">Order #</th>
                        <th className="py-2 pr-4">Customer</th>
                        <th className="py-2 pr-4">City</th>
                        <th className="py-2 pr-4">Total</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {analytics.recentOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 pr-4 font-semibold tabular-nums">{ord.orderNumber}</td>
                          <td className="py-3 pr-4">{ord.customerName}</td>
                          <td className="py-3 pr-4 text-neutral-500">{ord.shippingAddress.city}</td>
                          <td className="py-3 pr-4 font-semibold tabular-nums">{formatPKR(ord.totalAmount)}</td>
                          <td className="py-3 capitalize text-xs font-semibold">{ord.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'products' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveProduct} className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg">
                    {editingId ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs text-neutral-500 hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <input
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="Product Name"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm md:col-span-2"
                  />
                  <input
                    required
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    placeholder="Brand"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                  <select
                    value={productForm.categorySlug}
                    onChange={(e) => setProductForm({ ...productForm, categorySlug: e.target.value })}
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                    placeholder="Original Price (PKR)"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    type="number"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="Sale Price (PKR)"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    placeholder="Stock Qty"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    value={productForm.sizes}
                    onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                    placeholder="Sizes (comma separated)"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    value={productForm.colors}
                    onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                    placeholder="Colors (comma separated)"
                    className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>

                <textarea
                  required
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Product description..."
                  className="w-full p-3 rounded-xl border border-neutral-200 text-sm"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    placeholder="Image URL (or upload below)"
                    className="flex-1 min-w-[200px] h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                  />
                  <label className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageFile} className="hidden" />
                  </label>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="h-10 px-6 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingId ? 'Save Changes' : 'Add Product'}</span>
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 overflow-x-auto">
                <h2 className="font-display font-bold text-base mb-4">Inventory ({products.length})</h2>
                <table className="w-full text-sm">
                  <thead className="text-xs text-neutral-500 border-b border-neutral-200 text-left">
                    <tr>
                      <th className="py-2 pr-4">Product</th>
                      <th className="py-2 pr-4">Category</th>
                      <th className="py-2 pr-4">Price</th>
                      <th className="py-2 pr-4">Stock</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-medium max-w-[260px] truncate">{p.name}</td>
                        <td className="py-3 pr-4 text-neutral-500">{p.categoryName}</td>
                        <td className="py-3 pr-4 tabular-nums font-semibold">{formatPKR(p.price)}</td>
                        <td className={`py-3 pr-4 tabular-nums font-semibold ${p.stock <= 20 ? 'text-amber-700' : 'text-emerald-700'}`}>
                          {p.stock}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(p.id);
                              setProductForm({
                                name: p.name,
                                brand: p.brand,
                                categorySlug: p.categorySlug,
                                description: p.description,
                                originalPrice: String(p.originalPrice),
                                price: String(p.price),
                                stock: String(p.stock),
                                sizes: p.sizes.join(', '),
                                colors: p.colors.join(', '),
                                image: p.image,
                                isFeatured: p.isFeatured,
                                sections: p.sections,
                              });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="p-1.5 text-neutral-600 hover:text-[#111114]"
                            aria-label="Edit product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-600"
                            aria-label="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(catForm) });
                    setCatForm({ name: '', description: '', icon: 'Tag', accentColor: '#2B2E35' });
                    await refreshStore();
                    pushToast('Category created.');
                  } catch (err) {
                    pushToast((err as Error).message, 'error');
                  }
                }}
                className="bg-white rounded-3xl p-6 border border-neutral-200/80 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="Category Name"
                  className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                />
                <input
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  placeholder="Short description"
                  className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm sm:col-span-2"
                />
                <button type="submit" className="h-10 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-xs">
                  Add Category
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-white rounded-2xl p-4 border border-neutral-200/80 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm truncate">{cat.name}</p>
                      <p className="text-xs text-neutral-500">{cat.productCount ?? 0} products</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await apiRequest(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
                          await refreshStore();
                          pushToast('Category deleted.', 'info');
                        } catch (err) {
                          pushToast((err as Error).message, 'error');
                        }
                      }}
                      className="text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 overflow-x-auto">
              <h2 className="font-display font-bold text-lg mb-4">Customer Orders ({orders.length})</h2>
              <table className="w-full text-sm">
                <thead className="text-xs text-neutral-500 border-b border-neutral-200 text-left">
                  <tr>
                    <th className="py-2 pr-4">Order #</th>
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Total</th>
                    <th className="py-2">Status Workflow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 pr-4 font-bold tabular-nums">{ord.orderNumber}</td>
                      <td className="py-3 pr-4">
                        <p className="font-medium">{ord.customerName}</p>
                        <p className="text-xs text-neutral-500">{ord.customerPhone} · {ord.shippingAddress.city}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-neutral-500">{formatDate(ord.createdAt)}</td>
                      <td className="py-3 pr-4 font-semibold tabular-nums">{formatPKR(ord.totalAmount)}</td>
                      <td className="py-3">
                        <select
                          value={ord.status}
                          onChange={(e) => void handleStatusChange(ord.id, e.target.value as OrderStatus)}
                          className="h-9 px-2.5 rounded-lg border border-neutral-200 text-xs font-semibold bg-white"
                        >
                          {(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'customers' && (
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 overflow-x-auto">
              <h2 className="font-display font-bold text-lg mb-4">Registered Accounts ({customers.length})</h2>
              <table className="w-full text-sm">
                <thead className="text-xs text-neutral-500 border-b border-neutral-200 text-left">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Orders</th>
                    <th className="py-2">Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-medium">{c.name}</td>
                      <td className="py-3 pr-4 text-neutral-600">{c.email}</td>
                      <td className="py-3 pr-4 capitalize text-xs font-semibold">{c.role}</td>
                      <td className="py-3 pr-4 tabular-nums">{c.orderCount}</td>
                      <td className="py-3 tabular-nums font-semibold">{formatPKR(c.totalSpent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'coupons' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await apiRequest('/api/admin/coupons', {
                      method: 'POST',
                      body: JSON.stringify({
                        ...couponForm,
                        value: Number(couponForm.value),
                        minOrderAmount: Number(couponForm.minOrderAmount),
                        expiresAt: new Date(couponForm.expiresAt).toISOString(),
                      }),
                    });
                    setCouponForm({ code: '', description: '', type: 'percent', value: '10', minOrderAmount: '2000', expiresAt: '2027-12-31' });
                    await loadTabData();
                    pushToast('Coupon created.');
                  } catch (err) {
                    pushToast((err as Error).message, 'error');
                  }
                }}
                className="bg-white rounded-3xl p-6 border border-neutral-200/80 grid grid-cols-1 sm:grid-cols-6 gap-3"
              >
                <input
                  required
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  placeholder="CODE"
                  className="h-10 px-3 rounded-xl border border-neutral-200 text-sm uppercase"
                />
                <input
                  required
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  placeholder="Description"
                  className="h-10 px-3 rounded-xl border border-neutral-200 text-sm sm:col-span-2"
                />
                <select
                  value={couponForm.type}
                  onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value as 'percent' | 'fixed' })}
                  className="h-10 px-3 rounded-xl border border-neutral-200 text-sm bg-white"
                >
                  <option value="percent">% Off</option>
                  <option value="fixed">PKR Off</option>
                </select>
                <input
                  required
                  type="number"
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                  placeholder="Value"
                  className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                />
                <button type="submit" className="h-10 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-xs">
                  Add Coupon
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coupons.map((cp) => (
                  <div key={cp.id} className="bg-white rounded-2xl p-5 border border-neutral-200/80 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-bold text-base">{cp.code}</p>
                      <p className="text-xs text-neutral-500">{cp.description}</p>
                      <p className="text-[11px] text-neutral-400 mt-1 tabular-nums">
                        Used {cp.usageCount}/{cp.usageLimit} · Min {formatPKR(cp.minOrderAmount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void runAction(
                          () =>
                            apiRequest(`/api/admin/coupons/${cp.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ active: !cp.active }),
                            }),
                          cp.active ? 'Coupon paused.' : 'Coupon activated.',
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                        cp.active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      {cp.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'banners' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveBanner}
                className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg">
                    {editingBannerId ? 'Edit Hero Slide' : 'Add New Hero Slide'}
                  </h2>
                  {editingBannerId && (
                    <button
                      type="button"
                      onClick={resetBannerForm}
                      disabled={bannerSaving || bannerUploading}
                      className="text-xs text-neutral-500 hover:underline disabled:opacity-50"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                  <div className="w-full sm:w-72 h-36 shrink-0 rounded-2xl overflow-hidden border border-dashed border-neutral-300 bg-neutral-50 flex items-center justify-center">
                    {bannerForm.image ? (
                      <img src={bannerForm.image} alt="Banner preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center text-neutral-400">
                        <ImageIcon className="w-6 h-6 mx-auto mb-1" />
                        <p className="text-xs">No image selected</p>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold cursor-pointer focus-within:ring-2 focus-within:ring-[#D4AF37] ${
                          bannerUploading || bannerSaving ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        <Upload className="w-4 h-4" />
                        <span>
                          {bannerUploading ? 'Uploading...' : bannerForm.image ? 'Change Image' : 'Choose File'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleBannerImageFile}
                          disabled={bannerUploading || bannerSaving}
                          className="sr-only"
                        />
                      </label>
                      {bannerForm.image && !bannerUploading && (
                        <button
                          type="button"
                          onClick={() => setBannerForm((prev) => ({ ...prev, image: '' }))}
                          className="h-10 px-3 text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      value={bannerForm.image}
                      onChange={(e) => setBannerForm({ ...bannerForm, image: e.target.value })}
                      placeholder="Or paste an image URL"
                      className="w-full h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                    />
                    <p className="text-[11px] text-neutral-400">PNG, JPG or WebP, up to 4 MB. A wide image works best.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={bannerForm.title}
                    onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                    placeholder="Headline Title"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    maxLength={80}
                    value={bannerForm.highlight}
                    onChange={(e) => setBannerForm({ ...bannerForm, highlight: e.target.value })}
                    placeholder="Gold Highlight Word"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    maxLength={120}
                    value={bannerForm.ctaLink}
                    onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                    placeholder="Link (/shop)"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    minLength={4}
                    maxLength={240}
                    value={bannerForm.subtitle}
                    onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                    placeholder="Subtitle"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm sm:col-span-2"
                  />
                  <input
                    required
                    minLength={2}
                    maxLength={40}
                    value={bannerForm.ctaText}
                    onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                    placeholder="Button Text (Shop Now)"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={bannerForm.kicker}
                    onChange={(e) => setBannerForm({ ...bannerForm, kicker: e.target.value })}
                    placeholder="Small Top Text (NEW SEASON)"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    maxLength={60}
                    value={bannerForm.badgeText}
                    onChange={(e) => setBannerForm({ ...bannerForm, badgeText: e.target.value })}
                    placeholder="Badge Text (Limited Drop)"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    value={bannerForm.order}
                    onChange={(e) => setBannerForm({ ...bannerForm, order: e.target.value })}
                    placeholder="Slide Order (blank = last)"
                    className="h-10 px-3 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={bannerSaving || bannerUploading}
                  className="h-10 px-6 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-xs disabled:opacity-60"
                >
                  {bannerSaving ? 'Saving...' : editingBannerId ? 'Save Changes' : 'Add Hero Slide'}
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl overflow-hidden border border-neutral-200/80">
                    <div className="h-32 bg-[#0B0B0D] relative">
                      <img src={b.image} alt={b.title} className="w-full h-full object-cover opacity-75" />
                      <div className="absolute inset-0 bg-black/45 p-4 flex flex-col justify-end text-white">
                        <p className="font-display font-bold">{b.title} {b.highlight}</p>
                        <p className="text-xs text-neutral-200 truncate">{b.subtitle}</p>
                      </div>
                    </div>
                    <div className="p-3 flex justify-between items-center text-xs">
                      <span className="font-medium text-neutral-600">{b.active ? 'Visible on homepage' : 'Hidden'}</span>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => startBannerEdit(b)}
                          disabled={bannerSaving || bannerUploading}
                          className="inline-flex items-center gap-1 text-neutral-700 hover:underline font-medium disabled:opacity-50"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit / Change Image
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingBannerId === b.id) resetBannerForm();
                            void runAction(
                              () => apiRequest(`/api/admin/banners/${b.id}`, { method: 'DELETE' }),
                              'Banner deleted.',
                            );
                          }}
                          disabled={bannerSaving || bannerUploading}
                          className="text-red-600 hover:underline font-medium disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-3">
              <h2 className="font-display font-bold text-lg mb-2">Customer Reviews ({reviews.length})</h2>
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl border border-neutral-200 flex flex-wrap justify-between gap-3 items-start">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm">{rev.title} · {rev.rating}★</p>
                    <p className="text-xs text-neutral-600 mt-0.5">{rev.comment}</p>
                    <p className="text-[11px] text-neutral-400 mt-1">{rev.authorName} on {rev.productName}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void runAction(
                          () =>
                            apiRequest(`/api/admin/reviews/${rev.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ approved: !rev.approved }),
                            }),
                          rev.approved ? 'Review hidden.' : 'Review approved.',
                        )
                      }
                      className="text-xs px-3 py-1.5 rounded-full bg-neutral-100 font-semibold"
                    >
                      {rev.approved ? 'Hide' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runAction(
                          () => apiRequest(`/api/admin/reviews/${rev.id}`, { method: 'DELETE' }),
                          'Review deleted.',
                        )
                      }
                      className="text-xs px-3 py-1.5 rounded-full bg-red-50 text-red-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'content' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await apiRequest('/api/admin/content', {
                    method: 'PUT',
                    body: JSON.stringify({
                      brandTagline: contentForm.brandTagline,
                      freeShippingThreshold: Number(contentForm.freeShippingThreshold || 0),
                      standardShippingFee: Number(contentForm.standardShippingFee || 0),
                      supportPhone: contentForm.supportPhone,
                      supportEmail: contentForm.supportEmail,
                      aboutStory: contentForm.aboutStory,
                    }),
                  });
                  await refreshStore();
                  pushToast('Storefront content saved.');
                } catch (err) {
                  pushToast((err as Error).message, 'error');
                }
              }}
              className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4"
            >
              <h2 className="font-display font-bold text-lg">Website Content & Shipping Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  value={contentForm.brandTagline || ''}
                  onChange={(e) => setContentForm({ ...contentForm, brandTagline: e.target.value })}
                  placeholder="Tagline"
                  className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                />
                <input
                  value={contentForm.supportPhone || ''}
                  onChange={(e) => setContentForm({ ...contentForm, supportPhone: e.target.value })}
                  placeholder="Support Phone"
                  className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                />
                <input
                  type="number"
                  value={contentForm.freeShippingThreshold ?? 4999}
                  onChange={(e) => setContentForm({ ...contentForm, freeShippingThreshold: Number(e.target.value) })}
                  placeholder="Free Shipping Threshold (PKR)"
                  className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                />
                <input
                  type="number"
                  value={contentForm.standardShippingFee ?? 299}
                  onChange={(e) => setContentForm({ ...contentForm, standardShippingFee: Number(e.target.value) })}
                  placeholder="Standard Shipping Fee (PKR)"
                  className="h-10 px-3.5 rounded-xl border border-neutral-200 text-sm"
                />
              </div>
              <textarea
                rows={4}
                value={contentForm.aboutStory || ''}
                onChange={(e) => setContentForm({ ...contentForm, aboutStory: e.target.value })}
                placeholder="About Us story..."
                className="w-full p-3.5 rounded-xl border border-neutral-200 text-sm"
              />
              <button type="submit" className="h-10 px-6 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm">
                Save Content
              </button>
            </form>
          )}

          {tab === 'messages' && (
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-3">
              <h2 className="font-display font-bold text-lg">Customer Inquiries ({messages.length})</h2>
              {messages.length === 0 ? (
                <p className="text-sm text-neutral-500">No contact messages received yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="p-4 rounded-2xl border border-neutral-200 space-y-1">
                    <div className="flex justify-between gap-2">
                      <p className="font-semibold text-sm">{m.subject}</p>
                      <span className="text-[11px] text-neutral-400">{formatDate(m.createdAt)}</span>
                    </div>
                    <p className="text-xs text-neutral-600">{m.message}</p>
                    <p className="text-[11px] text-neutral-500">{m.name} · {m.email} {m.phone && `· ${m.phone}`}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
