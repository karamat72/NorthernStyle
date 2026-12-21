import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, saveDb } from '../config/db';
import { ENV } from '../config/env';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().max(24).optional().default(''),
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(1500),
});

router.get('/home', (_req, res) => {
  const db = getDb();
  const banners = [...db.banners].filter((b) => b.active).sort((a, b) => a.order - b.order);
  const categories = [...db.categories]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((c) => ({
      ...c,
      productCount: db.products.filter((p) => p.categorySlug === c.slug).length,
    }));

  res.json({
    banners,
    categories,
    products: db.products,
    reviews: db.reviews.filter((r) => r.approved).slice(0, 6),
    siteContent: db.siteContent,
    paymentConfig: {
      codEnabled: true,
      onlineGatewayEnabled: ENV.PAYMENT_GATEWAY_ENABLED,
    },
  });
});

router.post('/contact', (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all required fields.' });
    return;
  }

  const db = getDb();
  const msg = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: 'new' as const,
    createdAt: new Date().toISOString(),
  };

  db.contactMessages.unshift(msg);
  saveDb();
  res.status(201).json({ message: 'Thank you for reaching out. Our care team will reply shortly.', id: msg.id });
});

export default router;
