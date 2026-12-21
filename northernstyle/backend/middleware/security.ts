import type { Request, Response, NextFunction } from 'express';

/**
 * Validates URLs saved in products/banners to block unsafe schemes like javascript: or data:.
 */
export const isSafeAssetUrl = (value: string): boolean => {
  if (!value) return true;
  if (value.startsWith('/src/') || value.startsWith('/uploads/') || value.startsWith('/assets/')) {
    return !value.includes('..');
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

// Lightweight in-memory rate limiter for auth endpoints
const authAttempts = new Map<string, { count: number; resetAt: number }>();

export const authRateLimiter = (req: Request, res: Response, next: NextFunction): void => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(ip);

  if (!entry || entry.resetAt < now) {
    authAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }

  if (entry.count >= 25) {
    res.status(429).json({ error: 'Too many authentication attempts. Please try again in a minute.' });
    return;
  }

  entry.count += 1;
  next();
};

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error('[NORTHERNSTYLE API ERROR]', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
};
