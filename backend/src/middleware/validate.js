/**
 * Validation middleware factory.
 *
 * Usage in routes:
 *   router.post('/session',    validate(['playerName']), handler)
 *   router.post('/negotiate',  validate(['sessionId', 'message']), handler)
 *   router.post('/accept',     validate(['sessionId', 'price']), handler)
 *
 * Each validator in the chain runs in order.
 * If any check fails, it sends a 400 and stops — the route handler never runs.
 */

// ─── Generic field presence check ─────────────────────────────────────────────

/**
 * Checks that all listed fields exist and are non-empty in req.body.
 *
 * @param {string[]} fields - Field names to require
 * @returns {import('express').RequestHandler}
 */
function validate(fields = []) {
  return (req, res, next) => {
    const missing = fields.filter(field => {
      const value = req.body[field];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        error:   'Missing required fields',
        missing,
      });
    }

    next();
  };
}

// ─── Specific validators ───────────────────────────────────────────────────────

/**
 * Validates that `price` in req.body is a positive integer.
 * Use alongside validate(['price']) on the /accept route.
 *
 * @returns {import('express').RequestHandler}
 */
function validatePrice(req, res, next) {
  const price = Number(req.body.price);

  if (!Number.isInteger(price) || price <= 0) {
    return res.status(400).json({
      error: 'price must be a positive integer',
    });
  }

  // Normalise: store as a number on req.body so routes don't have to cast
  req.body.price = price;
  next();
}

/**
 * Validates that `message` in req.body doesn't exceed a reasonable length.
 * Prevents prompt injection attempts that are absurdly long.
 *
 * @param {number} [maxLength=1000]
 * @returns {import('express').RequestHandler}
 */
function validateMessageLength(maxLength = 1000) {
  return (req, res, next) => {
    const { message } = req.body;

    if (message && message.length > maxLength) {
      return res.status(400).json({
        error: `message exceeds maximum length of ${maxLength} characters`,
      });
    }

    next();
  };
}

module.exports = { validate, validatePrice, validateMessageLength };