import { Router } from 'express';
import { z } from 'zod';
import { getDb, saveDb } from '../config/db';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth';

const router = Router();

const cartSyncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
      size: z.string().min(1).max(40),
      color: z.string().min(1).max(40),
    }),
  ),
});

const wishlistSyncSchema = z.object({
  productIds: z.array(z.string().min(1)).max(100),
});

router.get('/cart', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ items: req.user!.cart });
});

router.put('/cart', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = cartSyncSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cart payload.' });
    return;
  }

  const db = getDb();
  req.user!.cart = parsed.data.items.filter((item) => db.products.some((p) => p.id === item.productId));
  saveDb();
  res.json({ items: req.user!.cart });
});

router.get('/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ productIds: req.user!.wishlist });
});

router.put('/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = wishlistSyncSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid wishlist payload.' });
    return;
  }

  const db = getDb();
  req.user!.wishlist = Array.from(
    new Set(parsed.data.productIds.filter((id) => db.products.some((p) => p.id === id))),
  );
  saveDb();
  res.json({ productIds: req.user!.wishlist });
});

export default router;
