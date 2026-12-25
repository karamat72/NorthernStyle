import fs from 'fs';
import path from 'path';
import express from 'express';
import { initDatabase } from './config/db';
import { ENV } from './config/env';
import { errorHandler } from './middleware/security';
import adminRouter from './routes/admin';
import authRouter from './routes/auth';
import cartRouter from './routes/cart';
import categoriesRouter from './routes/categories';
import contentRouter from './routes/content';
import ordersRouter from './routes/orders';
import productsRouter from './routes/products';

/**
 * NORTHERNSTYLE Express Server Entry Point
 * Hosts the separated /api/* REST backend alongside Vite middleware in development
 * and serves the compiled React frontend bundle from dist/ in production.
 */
async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Parse JSON payloads (6MB ceiling accommodates base64 image uploads)
  app.use(express.json({ limit: '6mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve validated locally uploaded product images
  if (!fs.existsSync(ENV.UPLOAD_DIR)) {
    fs.mkdirSync(ENV.UPLOAD_DIR, { recursive: true });
  }
  app.use('/uploads', express.static(ENV.UPLOAD_DIR));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'NORTHERNSTYLE' });
  });

  // REST API routes
  app.use('/api/auth', authRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/user', cartRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/content', contentRouter);
  app.use('/api/admin', adminRouter);

  // Unknown API route 404
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global error handler for APIs
  app.use(errorHandler);

  // Frontend serving: Vite middleware in dev, static dist/ in production
  if (ENV.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(ENV.PORT, '0.0.0.0', () => {
    console.log(`[NORTHERNSTYLE] Server running on http://0.0.0.0:${ENV.PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[NORTHERNSTYLE] Fatal startup error:', err);
  process.exit(1);
});   y rha server sai kar k pura  code doo
