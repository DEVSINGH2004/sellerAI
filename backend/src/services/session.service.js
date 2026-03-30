const { v4: uuidv4 }            = require('uuid');
const { generateConstraints }   = require('../game/constraints');
const { PRODUCT, LEADERBOARD }  = require('../config/constants');

// ─── In-memory stores ──────────────────────────────────────────────────────────
// Replace these with a database (e.g. Redis + Postgres) for production.
const sessions    = new Map();
const leaderboard = [];

// ─── Session ───────────────────────────────────────────────────────────────────

/**
 * Creates a new session with freshly rolled constraints.
 *
 * @param {string} playerName
 * @returns {object} The full session object
 */
function createSession(playerName) {
  const sessionId   = uuidv4();
  const constraints = generateConstraints();

  const session = {
    sessionId,
    playerName,
    constraints,
    history:    [],       // [{ role: 'user'|'assistant', content: string }]
    round:      0,
    status:     'active', // 'active' | 'won' | 'expired'
    finalPrice: null,
    startedAt:  Date.now(),
  };

  sessions.set(sessionId, session);
  return session;
}

/**
 * Returns a session by ID, or null if not found.
 *
 * @param {string} sessionId
 * @returns {object|null}
 */
function getSession(sessionId) {
  return sessions.get(sessionId) ?? null;
}

/**
 * Increments the round counter and appends a user message to history.
 * Call this at the start of every /negotiate request.
 *
 * @param {object} session
 * @param {string} userMessage
 */
function advanceRound(session, userMessage) {
  session.round++;
  session.history.push({ role: 'user', content: userMessage });
}

/**
 * Appends the assistant's reply to the session history.
 *
 * @param {object} session
 * @param {string} assistantReply - Clean reply text (tags already stripped)
 */
function recordReply(session, assistantReply) {
  session.history.push({ role: 'assistant', content: assistantReply });
}

/**
 * Marks the session as expired (rounds ran out with no deal).
 *
 * @param {object} session
 */
function expireSession(session) {
  session.status = 'expired';
}

/**
 * Closes the session as won, records the final price,
 * adds an entry to the leaderboard, and returns the player's rank.
 *
 * @param {object} session
 * @param {number} dealPrice
 * @returns {{ rank: number, totalPlayers: number, savings: number, savingsPct: number }}
 */
function closeSession(session, dealPrice) {
  session.status     = 'won';
  session.finalPrice = dealPrice;

  const savings    = PRODUCT.listPrice - dealPrice;
  const savingsPct = parseFloat(((savings / PRODUCT.listPrice) * 100).toFixed(1));

  leaderboard.push({
    playerName: session.playerName,
    finalPrice: dealPrice,
    savings,
    savingsPct,
    rounds:     session.round,
    sessionId:  session.sessionId,
    timestamp:  Date.now(),
  });

  // Keep sorted: lowest final price = best rank
  leaderboard.sort((a, b) => a.finalPrice - b.finalPrice);

  const rank = leaderboard.findIndex(e => e.sessionId === session.sessionId) + 1;

  return { rank, totalPlayers: leaderboard.length, savings, savingsPct };
}

/**
 * Returns how many rounds the player has left.
 *
 * @param {object} session
 * @returns {number}
 */
function getRoundsLeft(session) {
  return session.constraints.maxRounds - session.round;
}

// ─── Leaderboard ───────────────────────────────────────────────────────────────

/**
 * Returns the top N leaderboard entries with rank numbers attached.
 *
 * @returns {Array<object>}
 */
function getLeaderboard() {
  return leaderboard
    .slice(0, LEADERBOARD.MAX_ENTRIES)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

// ─── Exports ───────────────────────────────────────────────────────────────────
module.exports = {
  createSession,
  getSession,
  advanceRound,
  recordReply,
  expireSession,
  closeSession,
  getRoundsLeft,
  getLeaderboard,
};