import express from 'express';
import { fetchNews } from '../services/newsService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const category = String(req.query.category || '').toLowerCase();
  const forceRefresh = req.query.refresh === 'true';

  if (!category) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a category.'
    });
  }

  try {
    const result = await fetchNews(category, forceRefresh);
    res.json(result);
  } catch (error) {
    res.status(503).json({
      success: false,
      message: error.message,
      details: error.details || []
    });
  }
});

export default router;
