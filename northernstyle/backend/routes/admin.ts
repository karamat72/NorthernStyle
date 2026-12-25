import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { uploadProductImage } from '../config/cloudinary';
import { getDb, isMongoConnected, saveDb, toPublicUser } from '../config/db';
import { isCloudinaryConfigured } from '../config/env';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { isSafeAssetUrl, slugify } from '../middleware/security';
import type { BannerDoc, CategoryDoc, CouponDoc, OrderStatus, ProductDoc } from '../models/schemas';

const router = Router();

// Every admin route requires BOTH valid authentication AND admin role
router.use(requireAuth, requireAdmin);

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(2).max(40).optional(),
  brand: z.string().trim().min(2).max(60).default('NorthernStyle Studio'),
  categorySlug: z.string().trim().min(2).max(60),
  description: z.string().trim().min(5).max(1500),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  originalPrice: z.number().positive(),
  price: z.number().positive(),
  stock: z.number().int().nonnegative(),
  sizes: z.array(z.string().trim().min(1)).min(1),
  colors: z.array(z.string().trim().min(1)).min(1),
  image: z.string().trim().optional().default(''),
  visualKind: z
    .enum(['photo', 'watch', 'sunglasses', 'backpack', 'perfume', 'hoodie', 'shirt', 'jeans', 'kids', 'home'])
    .optional()
    .default('photo'),
  visualAccent: z.string().trim().optional().default('#2B2E35'),
  visualLabel: z.string().trim().max(40).optional(),
  sections: z
    .array(z.enum(['best_sellers', 'new_arrivals', 'trending', 'winter', 'recommended', 'special_offers']))
    .optional()
    .default(['new_arrivals']),
  isFeatured: z.boolean().optional().default(false),
});

const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).optional().default(''),
  icon: z.string().trim().max(30).optional().default('Tag'),
  accentColor: z.string().trim().max(20).optional().default('#2B2E35'),
  image: z.string().trim().optional().default(''),
  featured: z.boolean().optional().default(false),
  displayOrder: z.number().int().optional().default(99),
});

const couponSchema = z.object({
  code: z.string().trim().min(3).max(30).transform((v) => v.toUpperCase()),
  description: z.string().trim().min(2).max(160),
  type: z.enum(['percent', 'fixed']),
  value: z.number().positive(),
  minOrderAmount: z.number().nonnegative().default(0),
  maxDiscountAmount: z.number().positive().optional(),
  usageLimit: z.number().int().positive().default(500),
  active: z.boolean().default(true),
  expiresAt: z.string().min(4),
});

const textField = (label: string, min: number, max: number) =>
  z
    .string({ message: `${label} is required.` })
    .trim()
    .min(min, `${label} must be at least ${min} character${min === 1 ? '' : 's'}.`)
    .max(max, `${label} must be ${max} characters or less.`);

const bannerSchema = z.object({
  kicker: textField('Small top text', 2, 80),
  title: textField('Headline title', 2, 80),
  highlight: textField('Gold highlight word', 1, 80),
  subtitle: textField('Subtitle', 4, 240),
  ctaText: textField('Button text', 2, 40),
  ctaLink: textField('Link', 1, 120),
  badgeText: z.string().trim().max(60, 'Badge text must be 60 characters or less.').optional().default(''),
  image: z.string({ message: 'Banner image is required.' }).trim().min(1, 'Banner image is required.'),
  active: z.boolean().default(true),
  order: z.number().int('Slide order must be a whole number.').default(1),
});

const INVALID_BANNER_IMAGE = 'Banner image URL is not allowed. Upload an image or use an https:// link.';

// Keeps only the fields the client really sent, so schema defaults never
// overwrite saved values during a partial update.
function onlySentFields<T extends object>(data: T, body: unknown): Partial<T> {
  const sent = new Set(Object.keys((body ?? {}) as object));
  return Object.fromEntries(Object.entries(data).filter(([key]) => sent.has(key))) as Partial<T>;
}

// Dashboard Analytics
router.get('/analytics', (_req, res) => {
  const db = getDb();
  const nonCancelled = db.orders.filter((o) => o.status !== 'cancelled');
  const totalSales = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = db.orders.length;
  const totalCustomers = new Set([
    ...db.users.filter((u) => u.role === 'customer').map((u) => u.email.toLowerCase()),
    ...db.orders.map((o) => o.customerEmail.toLowerCase()),
  ]).size;
  const lowStockCount = db.products.filter((p) => p.stock <= 20).length;

  // Build daily/label revenue chart data from actual orders
  const byDay = new Map<string, { label: string; revenue: number; orders: number }>();
  for (const order of nonCancelled) {
    const dayKey = order.createdAt.slice(0, 10);
    const shortLabel = new Date(order.createdAt).toLocaleDateString('en-PK', {
      month: 'short',
      day: 'numeric',
    });
    const current = byDay.get(dayKey) || { label: shortLabel, revenue: 0, orders: 0 };
    current.revenue += order.totalAmount;
    current.orders += 1;
    byDay.set(dayKey, current);
  }
  const revenueSeries = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);

  // Category revenue breakdown
  const catMap = new Map<string, number>();
  for (const order of nonCancelled) {
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      const cat = prod?.categoryName || 'Other';
      catMap.set(cat, (catMap.get(cat) || 0) + item.lineTotal);
    }
  }
  const categoryRevenue = Array.from(catMap.entries())
    .map(([name, revenue]) => ({ name, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  res.json({
    metrics: {
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts: db.products.length,
      lowStockCount,
      avgOrderValue: nonCancelled.length ? Math.round(totalSales / nonCancelled.length) : 0,
      pendingOrders: db.orders.filter((o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'processing').length,
    },
    revenueSeries,
    categoryRevenue,
    integrations: {
      database: isMongoConnected() ? 'mongodb' : 'persistent-local-store',
      imageStorage: isCloudinaryConfigured() ? 'cloudinary' : 'local-uploads',
    },
    recentOrders: db.orders.slice(0, 6),
  });
});

// Upload image (Cloudinary when configured, validated local storage otherwise)
router.post('/upload', async (req, res) => {
  const schema = z.object({
    dataUrl: z.string().min(20),
    filename: z.string().max(100).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid upload request.' });
    return;
  }

  try {
    const result = await uploadProductImage(parsed.data.dataUrl, parsed.data.filename);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Products CRUD
router.post('/products', (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product details.' });
    return;
  }
  if (parsed.data.image && !isSafeAssetUrl(parsed.data.image)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }

  const db = getDb();
  const cat = db.categories.find((c) => c.slug === parsed.data.categorySlug);
  if (!cat) {
    res.status(400).json({ error: 'Selected category does not exist.' });
    return;
  }

  const orig = Math.max(parsed.data.originalPrice, parsed.data.price);
  const discountPercent = orig > parsed.data.price ? Math.round(((orig - parsed.data.price) / orig) * 100) : 0;
  const now = new Date().toISOString();
  const slugBase = slugify(parsed.data.name);
  const slug = db.products.some((p) => p.slug === slugBase)
    ? `${slugBase}-${crypto.randomBytes(2).toString('hex')}`
    : slugBase;

  const product: ProductDoc = {
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    slug,
    sku: parsed.data.sku || `NS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    brand: parsed.data.brand,
    categoryId: cat.id,
    categorySlug: cat.slug,
    categoryName: cat.name,
    description: parsed.data.description,
    highlights: parsed.data.highlights,
    originalPrice: orig,
    price: parsed.data.price,
    discountPercent,
    stock: parsed.data.stock,
    sizes: parsed.data.sizes,
    colors: parsed.data.colors,
    image: parsed.data.image,
    gallery: parsed.data.image ? [parsed.data.image] : [],
    visualKind: parsed.data.image ? 'photo' : parsed.data.visualKind,
    visualAccent: parsed.data.visualAccent,
    visualLabel: parsed.data.visualLabel,
    rating: 5.0,
    reviewCount: 0,
    sections: parsed.data.sections,
    isFeatured: parsed.data.isFeatured,
    createdAt: now,
    updatedAt: now,
  };

  db.products.unshift(product);
  saveDb();
  res.status(201).json({ product });
});

router.put('/products/:id', (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product update.' });
    return;
  }
  if (parsed.data.image && !isSafeAssetUrl(parsed.data.image)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }

  const db = getDb();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  if (parsed.data.categorySlug) {
    const cat = db.categories.find((c) => c.slug === parsed.data.categorySlug);
    if (cat) {
      product.categoryId = cat.id;
      product.categorySlug = cat.slug;
      product.categoryName = cat.name;
    }
  }

  Object.assign(product, onlySentFields(parsed.data, req.body));
  if (product.originalPrice < product.price) product.originalPrice = product.price;
  product.discountPercent =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;
  if (parsed.data.image) {
    product.visualKind = 'photo';
    product.gallery = [parsed.data.image];
  }
  product.updatedAt = new Date().toISOString();
  saveDb();
  res.json({ product });
});

router.delete('/products/:id', (req, res) => {
  const db = getDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== req.params.id);
  if (db.products.length === before) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  saveDb();
  res.json({ deleted: true });
});

// Categories CRUD
router.post('/categories', (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid category details.' });
    return;
  }
  if (parsed.data.image && !isSafeAssetUrl(parsed.data.image)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }

  const db = getDb();
  const slug = slugify(parsed.data.name);
  if (db.categories.some((c) => c.slug === slug)) {
    res.status(409).json({ error: 'A category with that name already exists.' });
    return;
  }

  const category: CategoryDoc = {
    id: `cat-${crypto.randomUUID().slice(0, 6)}`,
    name: parsed.data.name,
    slug,
    description: parsed.data.description,
    icon: parsed.data.icon,
    image: parsed.data.image || undefined,
    accentColor: parsed.data.accentColor,
    featured: parsed.data.featured,
    displayOrder: parsed.data.displayOrder,
  };
  db.categories.push(category);
  saveDb();
  res.status(201).json({ category });
});

router.delete('/categories/:id', (req, res) => {
  const db = getDb();
  const inUse = db.products.some((p) => p.categoryId === req.params.id);
  if (inUse) {
    res.status(400).json({ error: 'Cannot delete a category that still has assigned products.' });
    return;
  }
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  saveDb();
  res.json({ deleted: true });
});

// Orders management
router.get('/orders', (_req, res) => {
  const db = getDb();
  res.json({ orders: [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
});

router.patch('/orders/:id/status', (req, res) => {
  const schema = z.object({
    status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
    note: z.string().trim().max(200).optional(),
    paymentStatus: z.enum(['pending', 'paid', 'failed']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order status update.' });
    return;
  }

  const db = getDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const statusLabels: Record<OrderStatus, string> = {
    pending: 'Order marked pending',
    confirmed: 'Order confirmed by admin',
    processing: 'Order is being packed & verified',
    shipped: 'Dispatched with courier partner',
    delivered: 'Delivered to customer',
    cancelled: 'Order cancelled',
  };

  order.status = parsed.data.status;
  if (parsed.data.paymentStatus) {
    order.paymentStatus = parsed.data.paymentStatus;
  } else if (parsed.data.status === 'delivered') {
    order.paymentStatus = 'paid';
  }
  order.updatedAt = new Date().toISOString();
  order.timeline.push({
    status: parsed.data.status,
    note: parsed.data.note || statusLabels[parsed.data.status],
    timestamp: order.updatedAt,
  });

  saveDb();
  res.json({ order });
});

// Customers list
router.get('/customers', (_req, res) => {
  const db = getDb();
  const customers = db.users.map((u) => {
    const userOrders = db.orders.filter(
      (o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase(),
    );
    return {
      ...toPublicUser(u),
      orderCount: userOrders.length,
      totalSpent: userOrders.reduce((s, o) => s + o.totalAmount, 0),
    };
  });
  res.json({ customers });
});

// Coupons CRUD
router.get('/coupons', (_req, res) => {
  res.json({ coupons: getDb().coupons });
});

router.post('/coupons', (req, res) => {
  const parsed = couponSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid coupon data.' });
    return;
  }
  const db = getDb();
  if (db.coupons.some((c) => c.code === parsed.data.code)) {
    res.status(409).json({ error: 'Coupon code already exists.' });
    return;
  }
  const coupon: CouponDoc = {
    id: `cpn-${crypto.randomUUID().slice(0, 6)}`,
    ...parsed.data,
    usageCount: 0,
  };
  db.coupons.unshift(coupon);
  saveDb();
  res.status(201).json({ coupon });
});

router.patch('/coupons/:id', (req, res) => {
  const db = getDb();
  const coupon = db.coupons.find((c) => c.id === req.params.id);
  if (!coupon) {
    res.status(404).json({ error: 'Coupon not found.' });
    return;
  }
  if (typeof req.body.active === 'boolean') coupon.active = req.body.active;
  saveDb();
  res.json({ coupon });
});

router.delete('/coupons/:id', (req, res) => {
  const db = getDb();
  db.coupons = db.coupons.filter((c) => c.id !== req.params.id);
  saveDb();
  res.json({ deleted: true });
});

// Banners CRUD
router.get('/banners', (_req, res) => {
  res.json({ banners: [...getDb().banners].sort((a, b) => a.order - b.order) });
});

router.post('/banners', (req, res) => {
  const parsed = bannerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid banner details.' });
    return;
  }
  if (!isSafeAssetUrl(parsed.data.image)) {
    res.status(400).json({ error: INVALID_BANNER_IMAGE });
    return;
  }
  const db = getDb();
  const banner: BannerDoc = {
    id: `ban-${crypto.randomUUID().slice(0, 6)}`,
    ...parsed.data,
  };
  db.banners.push(banner);
  saveDb();
  res.status(201).json({ banner });
});

router.patch('/banners/:id', (req, res) => {
  const parsed = bannerSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid banner update.' });
    return;
  }
  const changes = onlySentFields(parsed.data, req.body);

  const db = getDb();
  const banner = db.banners.find((b) => b.id === req.params.id);
  if (!banner) {
    res.status(404).json({ error: 'Banner not found.' });
    return;
  }
  // An unchanged image is already in use, so only a new one needs checking
  if (changes.image && changes.image !== banner.image && !isSafeAssetUrl(changes.image)) {
    res.status(400).json({ error: INVALID_BANNER_IMAGE });
    return;
  }
  Object.assign(banner, changes);
  saveDb();
  res.json({ banner });
});

router.delete('/banners/:id', (req, res) => {
  const db = getDb();
  db.banners = db.banners.filter((b) => b.id !== req.params.id);
  saveDb();
  res.json({ deleted: true });
});

// Reviews moderation
router.get('/reviews', (_req, res) => {
  res.json({ reviews: getDb().reviews });
});

router.patch('/reviews/:id', (req, res) => {
  const db = getDb();
  const review = db.reviews.find((r) => r.id === req.params.id);
  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (typeof req.body.approved === 'boolean') review.approved = req.body.approved;
  saveDb();
  res.json({ review });
});

router.delete('/reviews/:id', (req, res) => {
  const db = getDb();
  db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
  saveDb();
  res.json({ deleted: true });
});

// Site content CMS & contact messages
router.put('/content', (req, res) => {
  const schema = z.object({
    brandTagline: z.string().trim().min(2).max(80).optional(),
    freeShippingThreshold: z.number().nonnegative().optional(),
    standardShippingFee: z.number().nonnegative().optional(),
    supportPhone: z.string().trim().max(40).optional(),
    supportEmail: z.string().trim().email().optional(),
    warehouseCity: z.string().trim().max(120).optional(),
    aboutStory: z.string().trim().max(1000).optional(),
    aboutMission: z.string().trim().max(1000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid site content settings.' });
    return;
  }
  const db = getDb();
  Object.assign(db.siteContent, parsed.data);
  saveDb();
  res.json({ siteContent: db.siteContent });
});

router.get('/messages', (_req, res) => {
  res.json({ messages: getDb().contactMessages });
});

router.patch('/messages/:id', (req, res) => {
  const db = getDb();
  const msg = db.contactMessages.find((m) => m.id === req.params.id);
  if (!msg) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  msg.status = 'replied';
  saveDb();
  res.json({ message: msg });
});

export default router;
