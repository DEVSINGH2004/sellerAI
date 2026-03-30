const { PRODUCT, PRICING, ROUNDS, STRATEGIES } = require('../config/constants');

/**
 * Rolls a random float between min (inclusive) and max (exclusive).
 */
function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Generates hidden seller constraints for a single session.
 * These are never sent to the frontend directly.
 *
 * @returns {{
 *   minPrice:    number,   // absolute floor — seller cannot go below this
 *   targetPrice: number,   // seller's ideal price — resists going below this
 *   strategy:    string,   // 'firm' | 'flexible' | 'emotional' | 'logical'
 *   maxRounds:   number,   // total rounds allowed in this session
 * }}
 */
function generateConstraints() {
  const minPrice = Math.floor(
    PRODUCT.listPrice * randomBetween(PRICING.MIN_PRICE_FLOOR, PRICING.MIN_PRICE_CEIL)
  );

  const targetPrice = Math.floor(
    PRODUCT.listPrice * randomBetween(PRICING.TARGET_FLOOR, PRICING.TARGET_CEIL)
  );

  const strategy = STRATEGIES[Math.floor(Math.random() * STRATEGIES.length)];

  const maxRounds =
    ROUNDS.MIN + Math.floor(Math.random() * (ROUNDS.MAX - ROUNDS.MIN + 1));

  return { minPrice, targetPrice, strategy, maxRounds };
}

module.exports = { generateConstraints };