'use strict';

// ─── Normalisation helpers ────────────────────────────────────────────────────

const MONTHS = {
  january: '01', february: '02', march: '03',  april:    '04',
  may:     '05', june:     '06', july:  '07',  august:   '08',
  september: '09', october: '10', november: '11', december: '12',
};

/**
 * Convert any supported date format to YYYY-MM-DD.
 * Supported: YYYY-MM-DD | DD Month YYYY | DD/MM/YYYY | DD.MM.YYYY
 * Returns null if the input cannot be parsed.
 */
function normalizeDate(str) {
  if (!str || typeof str !== 'string') return null;
  const s = str.trim();

  // ISO: 2000-03-05
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // Written: 05 March 2000 / 5 March 2000
  const written = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (written) {
    const month = MONTHS[written[2].toLowerCase()];
    if (month) return `${written[3]}-${month}-${written[1].padStart(2, '0')}`;
  }

  // Slash: DD/MM/YYYY
  const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) {
    return `${slash[3]}-${slash[2].padStart(2, '0')}-${slash[1].padStart(2, '0')}`;
  }

  // Dot: DD.MM.YYYY
  const dot = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dot) {
    return `${dot[3]}-${dot[2].padStart(2, '0')}-${dot[1].padStart(2, '0')}`;
  }

  return null;
}

/**
 * Lowercase, trim, collapse internal whitespace.
 */
function normalizeText(str) {
  if (!str || typeof str !== 'string') return '';
  return str.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Lowercase, remove punctuation, collapse whitespace.
 */
function normalizeAddress(str) {
  if (!str || typeof str !== 'string') return '';
  return str.toLowerCase().replace(/[^\w\s]/g, '').trim().replace(/\s+/g, ' ');
}

// ─── Comparison helpers ───────────────────────────────────────────────────────

/**
 * Returns true when the only difference between two normalised names
 * is a middle initial (single-letter word) in one of them.
 * e.g. "john a smith" vs "john smith" → true
 */
function isMiddleInitialDiff(a, b) {
  const stripInitials = (name) =>
    name.split(' ').filter((part) => part.length > 1).join(' ');
  return stripInitials(a) === stripInitials(b);
}

function compareName(formVal, docVal) {
  const a = normalizeText(formVal);
  const b = normalizeText(docVal);
  if (a === b) return null;

  const severity = isMiddleInitialDiff(a, b) ? 'LOW' : 'HIGH';
  return { field: 'fullName', formValue: formVal, docValue: docVal, documentValue: docVal, severity };
}

function compareDob(formVal, docVal) {
  const a = normalizeDate(formVal);
  const b = normalizeDate(docVal);
  // Both unparseable — treat as equal to avoid false positives
  if (!a && !b) return null;
  if (a && b && a === b) return null;
  return { field: 'dob', formValue: formVal, docValue: docVal, documentValue: docVal, severity: 'HIGH' };
}

/**
 * Word-overlap similarity: ≥50% shared words → MEDIUM, otherwise HIGH.
 */
function addressSeverity(a, b) {
  const wordsA = new Set(a.split(' ').filter(Boolean));
  const wordsB = new Set(b.split(' ').filter(Boolean));
  const common  = [...wordsA].filter((w) => wordsB.has(w)).length;
  const total   = Math.max(wordsA.size, wordsB.size);
  return total > 0 && common / total >= 0.5 ? 'MEDIUM' : 'HIGH';
}

function compareAddress(formVal, docVal) {
  const a = normalizeAddress(formVal);
  const b = normalizeAddress(docVal);
  if (a === b) return null;
  return {
    field: 'address',
    formValue:    formVal,
    docValue:     docVal,
    documentValue: docVal,
    severity: addressSeverity(a, b),
  };
}

// ─── Main export ──────────────────────────────────────────────────────────────

/**
 * Compare form data against AI-extracted document data.
 *
 * @param {object} form       - { fullName, dob, address }
 * @param {object} extracted  - { fullName, dob, address }
 * @param {object} present    - { id: boolean, address: boolean }
 * @returns {Array}           - array of mismatch objects
 */
function compareFields(form = {}, extracted = {}, present = {}) {
  const mismatches = [];

  // Name — always compared
  const nameMismatch = compareName(form.fullName || '', extracted.fullName || '');
  if (nameMismatch) mismatches.push(nameMismatch);

  // DOB — always compared
  const dobMismatch = compareDob(form.dob, extracted.dob);
  if (dobMismatch) mismatches.push(dobMismatch);

  // Address — only when address proof document is present
  if (present.address) {
    const addrMismatch = compareAddress(form.address || '', extracted.address || '');
    if (addrMismatch) mismatches.push(addrMismatch);
  }

  return mismatches;
}

module.exports = { compareFields, normalizeDate, normalizeText };
