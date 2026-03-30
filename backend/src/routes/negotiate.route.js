const express                                               = require('express');
const { validate, validatePrice, validateMessageLength }    = require('../middleware/validate');
const { getSession, advanceRound, recordReply,
        expireSession, closeSession, getRoundsLeft }        = require('../services/session.service');
const { buildPrompt }                                       = require('../game/prompt');
const { chat }                                              = require('../services/mistral.service');
const { parseReply }                                        = require('../game/parser');

const router = express.Router();

// ─── POST /api/negotiate ───────────────────────────────────────────────────────
/**
 * Player sends a message; AI seller replies.
 *
 * Body:    { sessionId: string, message: string }
 * Returns: varies by outcome — see inline comments below
 */
router.post(
  '/negotiate',
  validate(['sessionId', 'message']),
  validateMessageLength(1000),
  async (req, res) => {
    const { sessionId, message } = req.body;

    // ── 1. Load session ──────────────────────────────────────────────────────
    const session = getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    if (session.status !== 'active') {
      return res.status(400).json({ error: 'Session is no longer active', status: session.status });
    }

    // ── 2. Advance round + record user message ───────────────────────────────
    advanceRound(session, message.trim());

    const roundsLeft = getRoundsLeft(session);

    // ── 3. Rounds exhausted — expire without a deal ──────────────────────────
    if (roundsLeft < 0) {
      expireSession(session);
      return res.json({
        reply:      "I'm sorry, we've run out of time on this negotiation. Perhaps we can revisit another day!",
        status:     'expired',
        round:      session.round,
        roundsLeft: 0,
      });
    }

    // ── 4. Build prompt + call Mistral ───────────────────────────────────────
    try {
      const systemPrompt = buildPrompt(session);
      const rawReply     = await chat(systemPrompt, session.history);
      const parsed       = parseReply(rawReply);

      // ── 5. Record clean reply into history ──────────────────────────────
      recordReply(session, parsed.reply);

      // ── 6a. Deal reached ─────────────────────────────────────────────────
      if (parsed.type === 'deal' && parsed.dealPrice !== null) {
        const result = closeSession(session, parsed.dealPrice);

        return res.json({
          reply:          parsed.reply,
          status:         'won',
          dealPrice:      parsed.dealPrice,
          savings:        result.savings,
          savingsPct:     result.savingsPct,
          round:          session.round,
          roundsLeft,
          rank:           result.rank,
          totalPlayers:   result.totalPlayers,
          sellerMinPrice: session.constraints.minPrice,  // reveal after deal
        });
      }

      // ── 6b. Still negotiating ─────────────────────────────────────────────
      return res.json({
        reply:        parsed.reply,
        status:       'active',
        currentOffer: parsed.currentOffer,
        round:        session.round,
        roundsLeft,
      });

    } catch (err) {
      console.error('[negotiate] AI error:', err.message);
      return res.status(502).json({ error: 'AI service unavailable. Please try again.' });
    }
  }
);

// ─── POST /api/accept ──────────────────────────────────────────────────────────
/**
 * Player explicitly accepts the seller's current quoted price.
 *
 * Body:    { sessionId: string, price: number }
 * Returns: deal result or rejection if price is below seller's minimum
 */
router.post(
  '/accept',
  validate(['sessionId', 'price']),
  validatePrice,
  (req, res) => {
    const { sessionId, price } = req.body;

    // ── 1. Load session ──────────────────────────────────────────────────────
    const session = getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    if (session.status !== 'active') {
      return res.status(400).json({ error: 'Session is no longer active', status: session.status });
    }

    // ── 2. Check against seller's hidden floor ───────────────────────────────
    if (price < session.constraints.minPrice) {
      return res.json({
        accepted: false,
        message:  "That price is below what I'm able to accept. Let's keep talking.",
      });
    }

    // ── 3. Close the deal ────────────────────────────────────────────────────
    const result = closeSession(session, price);

    return res.json({
      accepted:       true,
      dealPrice:      price,
      savings:        result.savings,
      savingsPct:     result.savingsPct,
      round:          session.round,
      rank:           result.rank,
      totalPlayers:   result.totalPlayers,
      sellerMinPrice: session.constraints.minPrice,
    });
  }
);

module.exports = router;