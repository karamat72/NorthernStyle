import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { ENV } from './env';
import type { PublicUser, StoreDatabase, UserDoc } from '../models/schemas';
import { createInitialSeed } from '../seed/seedData';

/**
 * Persistent database layer.
 * - Uses MongoDB via Mongoose whenever MONGODB_URI is provided in environment variables.
 * - Uses atomic file-backed JSON storage in backend/data/store.json out of the box so all
 *   accounts, products, orders, cart syncs, coupons, and CMS updates persist across restarts.
 */

let memoryStore: StoreDatabase | null = null;
let mongoConnected = false;

export const isMongoConnected = () => mongoConnected;

const ensureDir = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const loadFromDisk = (): StoreDatabase => {
  ensureDir(ENV.DATA_DIR);
  ensureDir(ENV.UPLOAD_DIR);

  if (!fs.existsSync(ENV.DATA_FILE)) {
    const seeded = createInitialSeed();
    fs.writeFileSync(ENV.DATA_FILE, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }

  try {
    const raw = fs.readFileSync(ENV.DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    const fallback = createInitialSeed();
    return {
      ...fallback,
      ...parsed,
      siteContent: { ...fallback.siteContent, ...(parsed.siteContent || {}) },
    };
  } catch {
    const seeded = createInitialSeed();
    fs.writeFileSync(ENV.DATA_FILE, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }
};

export const initDatabase = async (): Promise<void> => {
  memoryStore = loadFromDisk();

  if (ENV.MONGODB_URI) {
    try {
      await mongoose.connect(ENV.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
      mongoConnected = true;
      console.log('[NORTHERNSTYLE DB] Connected to MongoDB.');
    } catch (err) {
      mongoConnected = false;
      console.warn('[NORTHERNSTYLE DB] MongoDB unreachable, using persistent local store:', (err as Error).message);
    }
  } else {
    console.log('[NORTHERNSTYLE DB] Using persistent local datastore at backend/data/store.json');
  }
};

export const getDb = (): StoreDatabase => {
  if (!memoryStore) {
    memoryStore = loadFromDisk();
  }
  return memoryStore;
};

/**
 * Atomically writes the datastore to disk to avoid partial JSON corruption.
 */
export const saveDb = (): void => {
  if (!memoryStore) return;
  ensureDir(ENV.DATA_DIR);
  const tempPath = path.join(ENV.DATA_DIR, `.store.${process.pid}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(memoryStore, null, 2), 'utf8');
  fs.renameSync(tempPath, ENV.DATA_FILE);
};

export const toPublicUser = (user: UserDoc): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  addresses: user.addresses,
  cart: user.cart,
  wishlist: user.wishlist,
  createdAt: user.createdAt,
});

export const generateOrderNumber = (db: StoreDatabase): string => {
  const max = db.orders.reduce((acc, ord) => {
    const num = Number(ord.orderNumber.replace(/[^0-9]/g, ''));
    return Number.isFinite(num) && num > acc ? num : acc;
  }, 1000);
  return `NS-${max + 1}`;
};
