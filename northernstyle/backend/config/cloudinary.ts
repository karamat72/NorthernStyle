import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { ENV, isCloudinaryConfigured } from './env';

/**
 * Image upload service.
 * Uploads directly to Cloudinary when CLOUDINARY_* environment variables are configured;
 * otherwise validates MIME/size and persists safely inside backend/uploads/.
 */

const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function uploadProductImage(dataUrl: string, originalName?: string): Promise<{
  url: string;
  provider: 'cloudinary' | 'local';
}> {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) {
    throw new Error('Invalid image format. Only JPG, PNG, and WebP images are allowed.');
  }

  const mimeType = match[1];
  const base64Body = match[2];
  const ext = ALLOWED_MIME[mimeType];
  const buffer = Buffer.from(base64Body, 'base64');

  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    throw new Error('Image size must be under 4 MB.');
  }

  // Optional Cloudinary signed upload
  if (isCloudinaryConfigured()) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'northernstyle/products';
    const signatureBase = `folder=${folder}&timestamp=${timestamp}${ENV.CLOUDINARY.API_SECRET}`;
    const signature = crypto.createHash('sha1').update(signatureBase).digest('hex');

    const formData = new FormData();
    formData.append('file', dataUrl);
    formData.append('api_key', ENV.CLOUDINARY.API_KEY);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(ENV.CLOUDINARY.CLOUD_NAME)}/image/upload`,
      { method: 'POST', body: formData },
    );

    if (!response.ok) {
      throw new Error('Cloudinary upload failed.');
    }
    const payload = (await response.json()) as { secure_url?: string };
    if (!payload.secure_url) {
      throw new Error('Cloudinary did not return a secure image URL.');
    }
    return { url: payload.secure_url, provider: 'cloudinary' };
  }

  // Local safe file storage with strict path confinement
  if (!fs.existsSync(ENV.UPLOAD_DIR)) {
    fs.mkdirSync(ENV.UPLOAD_DIR, { recursive: true });
  }

  const safeHint = (originalName || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 24);
  const filename = `${safeHint || 'img'}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const resolved = path.resolve(ENV.UPLOAD_DIR, filename);

  if (!resolved.startsWith(ENV.UPLOAD_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  fs.writeFileSync(resolved, buffer);
  return { url: `/uploads/${filename}`, provider: 'local' };
}
