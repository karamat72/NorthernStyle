import crypto from 'crypto';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

// Ephemeral in-memory fallback avoids hardcoded secrets when JWT_SECRET is not set.
const runtimeJwtSecret = crypto.randomBytes(32).toString('hex');

export const ENV = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_URL: process.env.APP_URL || 'http://localhost:3000',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : runtimeJwtSecret,
  JWT_EXPIRES_IN: '7d',
  ADMIN_PASSCODE: process.env.ADMIN_PASSCODE ? process.env.ADMIN_PASSCODE.trim() : '',
  CLOUDINARY: {
    CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
    API_KEY: process.env.CLOUDINARY_API_KEY || '',
    API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  },
  PAYMENT_GATEWAY_ENABLED: process.env.PAYMENT_GATEWAY_ENABLED === 'true',
  DATA_DIR: path.resolve(process.cwd(), 'backend', 'data'),
  DATA_FILE: path.resolve(process.cwd(), 'backend', 'data', 'store.json'),
  UPLOAD_DIR: path.resolve(process.cwd(), 'backend', 'uploads'),
};

export const isCloudinaryConfigured = () =>
  Boolean(ENV.CLOUDINARY.CLOUD_NAME && ENV.CLOUDINARY.API_KEY && ENV.CLOUDINARY.API_SECRET);
