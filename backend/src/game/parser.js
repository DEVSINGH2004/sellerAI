/**
 * Parses the raw AI reply and extracts the hidden price tag.
 *
 * The AI is instructed to end every reply with exactly one of:
 *   [DEAL:PRICE]   — seller is accepting / confirming a deal
 *   [OFFER:PRICE]  — seller is proposing or maintaining a price
 *   [NOOFFER]      — no specific price discussed this turn
 *
 * This parser:
 *   1. Detects which tag is present
 *   2. Extracts the price value (if any)
 *   3. Strips the tag from the visible reply text
 *   4. Returns a clean, structured result object
 */

const TAG = {
  DEAL:    /\[DEAL:(\d+)\]/i,
  OFFER:   /\[OFFER:(\d+)\]/i,
  NOOFFER: /\[NOOFFER\]/i,
  ANY:     /\[(DEAL|OFFER|NOOFFER)[^\]]*\]/gi,  // used to strip all tags from reply
};

/**
 * @typedef {Object} ParsedReply
 * @property {string}      reply         - Clean reply text with all tags stripped
 * @property {'deal'|'offer'|'nooffer'|'unknown'} type - What the AI signalled
 * @property {number|null} dealPrice     - Set when type === 'deal'
 * @property {number|null} currentOffer  - Set when type === 'offer'
 */

/**
 * @param {string} rawReply - Raw text returned by Mistral
 * @returns {ParsedReply}
 */
function parseReply(rawReply) {
  if (typeof rawReply !== 'string' || !rawReply.trim()) {
    return {
      reply:        'I need a moment to think about that.',
      type:         'unknown',
      dealPrice:    null,
      currentOffer: null,
    };
  }

  const dealMatch  = rawReply.match(TAG.DEAL);
  const offerMatch = rawReply.match(TAG.OFFER);

  // Strip ALL tags from the visible reply
  const reply = rawReply.replace(TAG.ANY, '').trim();

  // ── DEAL ──────────────────────────────────────────────────────────────────
  if (dealMatch) {
    return {
      reply,
      type:         'deal',
      dealPrice:    parseInt(dealMatch[1], 10),
      currentOffer: null,
    };
  }

  // ── OFFER ─────────────────────────────────────────────────────────────────
  if (offerMatch) {
    return {
      reply,
      type:         'offer',
      dealPrice:    null,
      currentOffer: parseInt(offerMatch[1], 10),
    };
  }

  // ── NOOFFER or missing tag (treat as no price signal) ─────────────────────
  return {
    reply,
    type:         'nooffer',
    dealPrice:    null,
    currentOffer: null,
  };
}

module.exports = { parseReply };