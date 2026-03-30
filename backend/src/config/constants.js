// ─── Product ───────────────────────────────────────────────────────────────────
const PRODUCT = {
  name:        'NovaTech X1 Laptop',
  description: 'High-performance laptop — M3 chip, 32GB RAM, 1TB SSD',
  listPrice:   2499,
};

// ─── Seller constraint bounds ──────────────────────────────────────────────────
// minPrice  is rolled between  MIN_PRICE_FLOOR  and  MIN_PRICE_CEIL  (% of listPrice)
// target    is rolled between  TARGET_FLOOR     and  TARGET_CEIL
const PRICING = {
  MIN_PRICE_FLOOR:  0.55,   // seller can never go below 55 % of list
  MIN_PRICE_CEIL:   0.65,   // upper bound for the random floor roll
  TARGET_FLOOR:     0.75,   // seller's ideal minimum profit starts here
  TARGET_CEIL:      0.85,
};

// ─── Round limits ──────────────────────────────────────────────────────────────
const ROUNDS = {
  MIN: 8,
  MAX: 12,
  URGENCY_THRESHOLD: 2,   // rounds left at which seller feels deadline pressure
};

// ─── Negotiation strategies ────────────────────────────────────────────────────
const STRATEGIES = ['firm', 'flexible', 'emotional', 'logical'];

// ─── Mistral ───────────────────────────────────────────────────────────────────
const MISTRAL = {
  MODEL:      'mistral-large-latest',
  MAX_TOKENS: 400,
};

// ─── Leaderboard ───────────────────────────────────────────────────────────────
const LEADERBOARD = {
  MAX_ENTRIES: 20,
};

module.exports = { PRODUCT, PRICING, ROUNDS, STRATEGIES, MISTRAL, LEADERBOARD };