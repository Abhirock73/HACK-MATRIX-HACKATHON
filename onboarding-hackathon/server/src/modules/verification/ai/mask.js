'use strict';

// Month names used to identify written dates (e.g. "05 March 2000")
const MONTH_NAMES =
  'January|February|March|April|May|June|July|August|September|October|November|December';

// Patterns that represent dates — these must NOT be masked
const DATE_PATTERNS = [
  // ISO date: 2000-03-05
  /\b\d{4}-\d{2}-\d{2}\b/g,
  // Written date: 05 March 2000 / 5 March 2000
  new RegExp(`\\b\\d{1,2}\\s+(?:${MONTH_NAMES})\\s+\\d{4}\\b`, 'gi'),
  // Slash date: 05/03/2000 or 03/05/2000
  /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g,
  // Dot date: 05.03.2000
  /\b\d{1,2}\.\d{1,2}\.\d{4}\b/g,
];

// Patterns that represent sensitive personal data — these WILL be masked
const SENSITIVE_PATTERNS = [
  // Phone: +91-9876543210 / +1 800 555 1234 / (123) 456-7890 / 9876543210
  /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
  // International phone with country code (10–13 digits, no separators)
  /\+?\d{10,13}\b/g,
  // Alphanumeric ID: e.g. passport A1234567, national ID AB123456
  /\b[A-Z]{1,3}\d{5,10}\b/g,
  // Pure numeric ID: 8 or more digit standalone numbers
  /\b\d{8,}\b/g,
];

function maskPersonalData(text) {
  if (typeof text !== 'string' || text.trim() === '') return text;

  // Step 1 — protect dates by replacing them with unique placeholders
  const dateTokens = [];
  let safeText = text;

  DATE_PATTERNS.forEach((pattern) => {
    safeText = safeText.replace(pattern, (match) => {
      const token = `__DATE_${dateTokens.length}__`;
      dateTokens.push({ token, original: match });
      return token;
    });
  });

  // Step 2 — mask sensitive patterns
  let masked = safeText;
  SENSITIVE_PATTERNS.forEach((pattern) => {
    masked = masked.replace(pattern, '[MASKED]');
  });

  // Step 3 — restore date placeholders
  dateTokens.forEach(({ token, original }) => {
    masked = masked.split(token).join(original);
  });

  return masked;
}

module.exports = { maskPersonalData };
