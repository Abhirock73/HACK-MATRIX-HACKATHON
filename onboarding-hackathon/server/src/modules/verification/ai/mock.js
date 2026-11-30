'use strict';

const FIELD_PATTERNS = {
  fullName: /^(?:Name|Customer)\s*:\s*(.+)/im,
  dob:      /^(?:Date of Birth|DOB)\s*:\s*(.+)/im,
  address:  /^Address\s*:\s*(.+)/im,
};

const DOC_TYPE_MAP = [
  { keywords: ['government id', 'govt id', 'national id', 'passport'], type: 'ID' },
  { keywords: ['utility bill', 'bank statement'],                        type: 'ADDRESS' },
];

function detectDocumentType(docType = '') {
  const lower = docType.toLowerCase();
  for (const entry of DOC_TYPE_MAP) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.type;
    }
  }
  return 'OTHER';
}

function extractField(text, pattern) {
  const match = text.match(pattern);
  return match ? match[1].trim() : null;
}

function calcConfidence(fullName, dob, address) {
  const found = [fullName, dob, address].filter(Boolean).length;
  return parseFloat((found / 3).toFixed(2));
}

function mockExtract(docType, text) {
  if (typeof text !== 'string') {
    return { fullName: null, dob: null, address: null, documentType: 'OTHER', confidence: 0 };
  }

  const fullName      = extractField(text, FIELD_PATTERNS.fullName);
  const dob           = extractField(text, FIELD_PATTERNS.dob);
  const address       = extractField(text, FIELD_PATTERNS.address);
  const documentType  = detectDocumentType(docType);
  const confidence    = calcConfidence(fullName, dob, address);

  return { fullName, dob, address, documentType, confidence };
}

module.exports = { mockExtract };
