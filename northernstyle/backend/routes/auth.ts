import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, saveDb, toPublicUser } from '../config/db';
import { ENV } from '../config/env';
import {
  hashPassword,
  requireAuth,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from '../middleware/auth';
import { authRateLimiter } from '../middleware/security';
import type { Address, UserDoc } from '../models/schemas';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120).transform((v) => v.toLowerCase()),
  phone: z.string().trim().min(7).max(24).optional().default(''),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(120).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

const bootstrapSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
  passcode: z.string().optional(),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(24),
});

const addressSchema = z.object({
  label: z.string().trim().min(1).max(30),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(24),
  street: z.string().trim().min(4).max(200),
  city: z.string().trim().min(2).max(60),
  province: z.string().trim().min(2).max(60),
  postalCode: z.string().trim().min(3).max(15),
  isDefault: z.boolean().optional(),
});

const safeStringEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// Check whether the initial admin account has been claimed
router.get('/bootstrap-status', (_req, res) => {
  const db = getDb();
  const hasAdmin = db.users.some((u) => u.role === 'admin');
  res.json({
    adminClaimed: db.adminClaimed || hasAdmin,
    passcodeConfigured: Boolean(ENV.ADMIN_PASSCODE),
  });
});

// One-time secure admin account claim (or ADMIN_PASSCODE-verified setup)
router.post('/bootstrap-admin', authRateLimiter, (req, res) => {
  const parsed = bootstrapSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid setup fields.' });
    return;
  }

  const db = getDb();
  const hasAdmin = db.users.some((u) => u.role === 'admin');

  if (ENV.ADMIN_PASSCODE) {
    if (!parsed.data.passcode || !safeStringEqual(parsed.data.passcode, ENV.ADMIN_PASSCODE)) {
      res.status(403).json({ error: 'Invalid admin setup passcode.' });
      return;
    }
  } else if (db.adminClaimed || hasAdmin) {
    res.status(403).json({ error: 'Admin account has already been claimed. Please sign in.' });
    return;
  }

  const existing = db.users.find((u) => u.email === parsed.data.email);
  if (existing) {
    existing.role = 'admin';
    existing.passwordHash = hashPassword(parsed.data.password);
    existing.name = parsed.data.name;
    db.adminClaimed = true;
    saveDb();
    const token = signAuthToken(existing);
    res.status(200).json({ token, user: toPublicUser(existing) });
    return;
  }

  const adminUser: UserDoc = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: '',
    passwordHash: hashPassword(parsed.data.password),
    role: 'admin',
    addresses: [],
    cart: [],
    wishlist: [],
    createdAt: new Date().toISOString(),
  };

  db.users.push(adminUser);
  db.adminClaimed = true;
  saveDb();

  const token = signAuthToken(adminUser);
  res.status(201).json({ token, user: toPublicUser(adminUser) });
});

router.post('/register', authRateLimiter, (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please provide valid registration details.' });
    return;
  }

  const db = getDb();
  if (db.users.some((u) => u.email === parsed.data.email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const user: UserDoc = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    passwordHash: hashPassword(parsed.data.password),
    role: 'customer',
    addresses: [],
    cart: [],
    wishlist: [],
    createdAt: new Date().toISOString(),
  };

  db.users.push(user);
  saveDb();

  const token = signAuthToken(user);
  res.status(201).json({ token, user: toPublicUser(user) });
});

router.post('/login', authRateLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }

  const db = getDb();
  const user = db.users.find((u) => u.email === parsed.data.email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signAuthToken(user);
  res.json({ token, user: toPublicUser(user) });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: toPublicUser(req.user!) });
});

router.put('/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile details.' });
    return;
  }
  req.user!.name = parsed.data.name;
  req.user!.phone = parsed.data.phone;
  saveDb();
  res.json({ user: toPublicUser(req.user!) });
});

router.post('/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid address.' });
    return;
  }

  const user = req.user!;
  if (parsed.data.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  const newAddress: Address = {
    id: `addr-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    isDefault: parsed.data.isDefault || user.addresses.length === 0,
  };

  user.addresses.push(newAddress);
  saveDb();
  res.status(201).json({ user: toPublicUser(user), address: newAddress });
});

router.delete('/addresses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  user.addresses = user.addresses.filter((a) => a.id !== req.params.id);
  if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }
  saveDb();
  res.json({ user: toPublicUser(user) });
});

export default router;
