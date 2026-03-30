const express              = require('express');
const { getLeaderboard }   = require('../services/session.service');
const { PRODUCT }          = require('../config/constants');

const router = express.Router();

/**
 * GET /api/leaderboard
 * Returns top 20 deals sorted by lowest final price.
 */
router.get('/leaderboard', (_req, res) => {
  res.json(getLeaderboard());
});

/**
 * GET /api/product
 * Returns the product being sold this session.
 */
router.get('/product', (_req, res) => {
  res.json(PRODUCT);
});

module.exports = router;