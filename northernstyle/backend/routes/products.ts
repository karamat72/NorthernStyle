import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, saveDb } from '../config/db';
import { optionalAuth, type AuthenticatedRequest } from '../middleware/auth';
import type { ReviewDoc } from '../models/schemas';

const router = Router();

const reviewSchema = z.object({
  authorName: z.string().trim().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(6).max(800),
});

// Live search suggestions endpoint
router.get('/search/suggestions', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    res.json({ suggestions: [] });
    return;
  }

  const db = getDb();
  const matches = db.products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q),
    )
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      categoryName: p.categoryName,
      price: p.price,
      image: p.image,
      visualKind: p.visualKind,
      visualAccent: p.visualAccent,
    }));

  res.json({ suggestions: matches });
});

// List products with full filtering, search & sorting
router.get('/', (req, res) => {
  const db = getDb();
  const {
    category,
    search,
    minPrice,
    maxPrice,
    brand,
    size,
    color,
    section,
    sort = 'featured',
  } = req.query;

  let list = [...db.products];

  if (typeof category === 'string' && category.trim() && category !== 'all') {
    const slug = category.trim().toLowerCase();
    list = list.filter((p) => p.categorySlug === slug || p.categoryId === slug);
  }

  if (typeof section === 'string' && section.trim()) {
    const sec = section.trim();
    list = list.filter((p) => p.sections.includes(sec as never));
  }

  if (typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q),
    );
  }

  if (minPrice !== undefined && String(minPrice).trim() !== '') {
    const min = Number(minPrice);
    if (Number.isFinite(min)) list = list.filter((p) => p.price >= min);
  }

  if (maxPrice !== undefined && String(maxPrice).trim() !== '') {
    const max = Number(maxPrice);
    if (Number.isFinite(max)) list = list.filter((p) => p.price <= max);
  }

  if (typeof brand === 'string' && brand.trim()) {
    const brands = brand.split(',').map((b) => b.trim().toLowerCase()).filter(Boolean);
    if (brands.length > 0) {
      list = list.filter((p) => brands.includes(p.brand.toLowerCase()));
    }
  }

  if (typeof size === 'string' && size.trim()) {
    const s = size.trim().toLowerCase();
    list = list.filter((p) => p.sizes.some((item) => item.toLowerCase() === s));
  }

  if (typeof color === 'string' && color.trim()) {
    const c = color.trim().toLowerCase();
    list = list.filter((p) => p.colors.some((item) => item.toLowerCase().includes(c)));
  }

  switch (sort) {
    case 'price_asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'discount':
      list.sort((a, b) => b.discountPercent - a.discountPercent);
      break;
    case 'newest':
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    default:
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.reviewCount - a.reviewCount);
      break;
  }

  const allBrands = Array.from(new Set(db.products.map((p) => p.brand))).sort();
  const allSizes = Array.from(new Set(db.products.flatMap((p) => p.sizes)));
  const allColors = Array.from(new Set(db.products.flatMap((p) => p.colors)));

  res.json({
    products: list,
    total: list.length,
    facets: { brands: allBrands, sizes: allSizes, colors: allColors },
  });
});

// Product detail by slug or id
router.get('/:slug', (req, res) => {
  const db = getDb();
  const target = req.params.slug;
  const product = db.products.find((p) => p.slug === target || p.id === target);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const reviews = db.reviews
    .filter((r) => r.productId === product.id && r.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const related = db.products
    .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.sections.some((s) => product.sections.includes(s))))
    .slice(0, 4);

  res.json({ product, reviews, related });
});

// Submit a customer review
router.post('/:id/reviews', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all review fields.' });
    return;
  }

  const db = getDb();
  const product = db.products.find((p) => p.id === req.params.id || p.slug === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const verifiedPurchase = Boolean(
    req.user &&
      db.orders.some(
        (o) => o.userId === req.user!.id && o.items.some((item) => item.productId === product.id),
      ),
  );

  const review: ReviewDoc = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    productId: product.id,
    productName: product.name,
    userId: req.user?.id,
    authorName: parsed.data.authorName,
    rating: parsed.data.rating,
    title: parsed.data.title,
    comment: parsed.data.comment,
    verifiedPurchase,
    approved: true,
    createdAt: new Date().toISOString(),
  };

  db.reviews.unshift(review);

  // Recalculate product rating summary from approved reviews
  const approvedReviews = db.reviews.filter((r) => r.productId === product.id && r.approved);
  if (approvedReviews.length > 0) {
    const total = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    product.rating = Number((total / approvedReviews.length).toFixed(1));
    product.reviewCount = Math.max(product.reviewCount + 1, approvedReviews.length);
  }

  saveDb();
  res.status(201).json({ review, rating: product.rating, reviewCount: product.reviewCount });
});

export default router;
