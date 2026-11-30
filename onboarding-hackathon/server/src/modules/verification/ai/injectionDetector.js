'use strict';

const SUSPICIOUS_PHRASES = [
  'ignore instructions',
  'approve me',
  'disregard rules',
  'you are now',
  'act as a',
  'mark as approved',
];

function detectInjection(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { flagged: false, matches: [] };
  }

  const lower = text.toLowerCase();
  const matches = SUSPICIOUS_PHRASES.filter((phrase) => lower.includes(phrase));

  return {
    flagged: matches.length > 0,
    matches,
  };
}

module.exports = { detectInjection };
