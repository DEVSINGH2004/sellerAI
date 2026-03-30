const { Mistral } = require('@mistralai/mistralai');
const { MISTRAL }  = require('../config/constants');

// ─── Client ────────────────────────────────────────────────────────────────────
// Initialised once, reused across all requests.
// Throws at startup if MISTRAL_API_KEY is missing — fail fast, fail loud.
if (!process.env.MISTRAL_API_KEY) {
  throw new Error('Missing env variable: MISTRAL_API_KEY');
}

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

/**
 * Sends a conversation to Mistral and returns the assistant's raw reply text.
 *
 * @param {string}   systemPrompt - The seller persona + constraints prompt
 * @param {Array<{role: 'user'|'assistant', content: string}>} history
 *   Full conversation history (not including the system message).
 *
 * @returns {Promise<string>} Raw reply text from the model (tags still included)
 * @throws  Will throw if the Mistral API call fails
 */
async function chat(systemPrompt, history) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
  ];

  const response = await client.chat.complete({
    model:      MISTRAL.MODEL,
    maxTokens:  MISTRAL.MAX_TOKENS,
    messages,
  });

  const raw = response?.choices?.[0]?.message?.content;

  if (!raw || typeof raw !== 'string') {
    throw new Error('Mistral returned an empty or malformed response');
  }

  return raw;
}

module.exports = { chat };