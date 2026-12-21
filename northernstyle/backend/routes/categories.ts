import { Router } from 'express';
import { getDb } from '../config/db';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const categories = [...db.categories]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((cat) => ({
      ...cat,
      productCount: db.products.filter((p) => p.categorySlug === cat.slug).length,
    }));
  res.json({ categories });
});

export default router;
