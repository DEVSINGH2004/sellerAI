const express                       = require('express');
const { validate }                  = require('../middleware/validate');
const { createSession }             = require('../services/session.service');
const { PRODUCT }                   = require('../config/constants');

const router = express.Router();

/**
 * POST /api/session
 * Starts a new negotiation session.
 *
 * Body:   { playerName: string }
 * Returns { sessionId, product, listPrice, maxRounds, openingMessage }
 */
router.post('/', validate(['playerName']), (req, res) => {
  const { playerName } = req.body;

  const session = createSession(playerName.trim());

  res.status(201).json({
    sessionId:      session.sessionId,
    product:        PRODUCT,
    listPrice:      PRODUCT.listPrice,
    maxRounds:      session.constraints.maxRounds,
    openingMessage: `Hi! I'm Alex, your sales representative. `
                  + `Today I'm offering the ${PRODUCT.name} at our standard price of `
                  + `$${PRODUCT.listPrice.toLocaleString()}. How can I help you?`,
  });
});

module.exports = router;