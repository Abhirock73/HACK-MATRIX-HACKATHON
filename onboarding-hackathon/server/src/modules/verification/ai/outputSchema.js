'use strict';

const VALID_DOC_TYPES = ['ID', 'ADDRESS', 'OTHER'];

function isStringOrNull(value) {
  return value === null || typeof value === 'string';
}

function validateAiOutput(raw) {
  let data;

  // Parse if raw is a string
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return { valid: false, error: 'AI output is not valid JSON.' };
    }
  } else if (raw !== null && typeof raw === 'object') {
    data = raw;
  } else {
    return { valid: false, error: 'AI output must be a JSON string or object.' };
  }

  // Validate fullName, dob, address
  for (const field of ['fullName', 'dob', 'address']) {
    if (!isStringOrNull(data[field])) {
      return { valid: false, error: `Field "${field}" must be a string or null.` };
    }
  }

  // Validate documentType - default gracefully if missing or invalid
  if (!VALID_DOC_TYPES.includes(data.documentType)) {
    data.documentType = 'OTHER';
  }

  // Validate confidence - default gracefully based on extracted fields if missing
  if (typeof data.confidence !== 'number' || data.confidence < 0 || data.confidence > 1) {
    const found = [data.fullName, data.dob, data.address].filter(Boolean).length;
    data.confidence = parseFloat((found / 3).toFixed(2));
  }

  return { valid: true, data };
}

async function extractWithValidation(callFn, retries = 1) {
  let raw;

  try {
    raw = await callFn();
  } catch (err) {
    return { ok: false, flag: 'AI_UNAVAILABLE' };
  }

  const first = validateAiOutput(raw);
  if (first.valid) return { ok: true, data: first.data };

  // Retry once if allowed
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      raw = await callFn();
    } catch {
      return { ok: false, flag: 'AI_UNAVAILABLE' };
    }

    const result = validateAiOutput(raw);
    if (result.valid) return { ok: true, data: result.data };
  }

  return { ok: false, flag: 'INVALID_AI_OUTPUT' };
}

module.exports = { validateAiOutput, extractWithValidation };
