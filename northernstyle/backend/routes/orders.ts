import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { generateOrderNumber, getDb, saveDb } from '../config/db';
import { ENV } from '../config/env';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth';
import type { OrderDoc, OrderItemDoc } from '../models/schemas';

const router = Router();

const couponValidateSchema = z.object({
  code: z.string().trim().min(2).max(40),
  subtotal: z.number().nonnegative(),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerEmail: z.string().trim().email().max(120),
  customerPhone: z.string().trim().min(7).max(24),
  shippingAddress: z.object({
    label: z.string().trim().min(1).max(30).default('Home'),
    fullName: z.string().trim().min(2).max(80),
    phone: z.string().trim().min(7).max(24),
    street: z.string().trim().min(4).max(220),
    city: z.string().trim().min(2).max(60),
    province: z.string().trim().min(2).max(60),
    postalCode: z.string().trim().min(3).max(16),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        size: z.string().min(1).max(40),
        color: z.string().min(1).max(40),
      }),
    )
    .min(1),
  couponCode: z.string().trim().max(40).optional(),
  paymentMethod: z.enum(['cod', 'online']).default('cod'),
  notes: z.string().trim().max(400).optional(),
});

// Validate a discount coupon against current server rules
router.post('/coupons/validate', (req, res) => {
  const parsed = couponValidateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid coupon code.' });
    return;
  }

  const db = getDb();
  const code = parsed.data.code.toUpperCase();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);

  if (!coupon) {
    res.status(404).json({ error: 'Coupon code is invalid or inactive.' });
    return;
  }
  if (new Date(coupon.expiresAt).getTime() < Date.now()) {
    res.status(400).json({ error: 'This coupon has expired.' });
    return;
  }
  if (coupon.usageCount >= coupon.usageLimit) {
    res.status(400).json({ error: 'This coupon usage limit has been reached.' });
    return;
  }
  if (parsed.data.subtotal < coupon.minOrderAmount) {
    res.status(400).json({
      error: `Minimum order of PKR ${coupon.minOrderAmount.toLocaleString()} required for ${coupon.code}.`,
    });
    return;
  }

  let discountAmount =
    coupon.type === 'percent'
      ? Math.round((parsed.data.subtotal * coupon.value) / 100)
      : coupon.value;
  if (coupon.maxDiscountAmount) {
    discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
  }
  discountAmount = Math.min(discountAmount, parsed.data.subtotal);

  res.json({
    valid: true,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      value: coupon.value,
      discountAmount,
    },
  });
});

// Place a new order — recomputes ALL prices, discounts, shipping, and stock server-side
router.post('/', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all checkout fields.' });
    return;
  }

  const db = getDb();
  const resolvedItems: OrderItemDoc[] = [];

  for (const line of parsed.data.items) {
    const product = db.products.find((p) => p.id === line.productId);
    if (!product) {
      res.status(400).json({ error: 'One or more items in your cart are no longer available.' });
      return;
    }
    if (product.stock < line.quantity) {
      res.status(400).json({ error: `Only ${product.stock} left in stock for ${product.name}.` });
      return;
    }
    resolvedItems.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.image,
      visualKind: product.visualKind,
      visualAccent: product.visualAccent,
      size: line.size,
      color: line.color,
      unitPrice: product.price,
      quantity: line.quantity,
      lineTotal: product.price * line.quantity,
    });
  }

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  let discountAmount = 0;
  let appliedCouponCode: string | undefined;

  if (parsed.data.couponCode) {
    const code = parsed.data.couponCode.toUpperCase();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (
      coupon &&
      new Date(coupon.expiresAt).getTime() >= Date.now() &&
      coupon.usageCount < coupon.usageLimit &&
      subtotal >= coupon.minOrderAmount
    ) {
      discountAmount =
        coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
      if (coupon.maxDiscountAmount) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
      }
      discountAmount = Math.min(discountAmount, subtotal);
      appliedCouponCode = coupon.code;
      coupon.usageCount += 1;
    }
  }

  const discountedSubtotal = subtotal - discountAmount;
  const shippingFee =
    discountedSubtotal >= db.siteContent.freeShippingThreshold ? 0 : db.siteContent.standardShippingFee;
  const totalAmount = discountedSubtotal + shippingFee;

  // Decrement inventory atomically
  for (const item of resolvedItems) {
    const product = db.products.find((p) => p.id === item.productId);
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
    }
  }

  const now = new Date().toISOString();
  const orderNumber = generateOrderNumber(db);
  const paymentMethod =
    parsed.data.paymentMethod === 'online' && ENV.PAYMENT_GATEWAY_ENABLED ? 'online' : 'cod';

  const order: OrderDoc = {
    id: `ord-${crypto.randomUUID().slice(0, 8)}`,
    orderNumber,
    userId: req.user?.id,
    customerName: parsed.data.customerName,
    customerEmail: parsed.data.customerEmail.toLowerCase(),
    customerPhone: parsed.data.customerPhone,
    shippingAddress: parsed.data.shippingAddress,
    items: resolvedItems,
    subtotal,
    discountAmount,
    couponCode: appliedCouponCode,
    shippingFee,
    totalAmount,
    paymentMethod,
    paymentStatus: 'pending',
    status: 'confirmed',
    timeline: [
      { status: 'pending', note: 'Order placed via NORTHERNSTYLE storefront', timestamp: now },
      {
        status: 'confirmed',
        note:
          paymentMethod === 'cod'
            ? 'Confirmed for Cash on Delivery dispatch'
            : 'Confirmed — awaiting online payment verification',
        timestamp: now,
      },
    ],
    notes: parsed.data.notes,
    createdAt: now,
    updatedAt: now,
  };

  db.orders.unshift(order);

  // Clear authenticated user's synced cart after order placement
  if (req.user) {
    req.user.cart = [];
  }

  saveDb();
  res.status(201).json({ order });
});

// Get signed-in customer's own order history
router.get('/my-orders', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const orders = db.orders
    .filter(
      (o) => o.userId === req.user!.id || o.customerEmail.toLowerCase() === req.user!.email.toLowerCase(),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ orders });
});

// Public tracking lookup by order number (returns masked privacy-safe info)
router.get('/track/:orderNumber', (req, res) => {
  const db = getDb();
  const code = req.params.orderNumber.trim().toUpperCase();
  const order = db.orders.find((o) => o.orderNumber.toUpperCase() === code);
  if (!order) {
    res.status(404).json({ error: 'No order found with that tracking number.' });
    return;
  }

  res.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      city: order.shippingAddress.city,
      province: order.shippingAddress.province,
      itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      timeline: order.timeline,
      createdAt: order.createdAt,
      items: order.items.map((i) => ({
        name: i.name,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
      })),
    },
  });
});

export default router;
