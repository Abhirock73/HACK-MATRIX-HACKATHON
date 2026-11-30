'use strict';

const REVIEW_MESSAGE =
  'Your application has been sent for review. A bank reviewer will make the final decision.';

// Maps a rule name to a plain-English fix instruction
const RULE_MESSAGES = {
  AGE_18_PLUS:
    'You must be 18 years or older to apply. Please check the date of birth you provided.',
  ID_PROOF_PRESENT:
    'A valid government-issued ID (such as a passport or national ID) is required. Please upload your ID document.',
  ADDRESS_PROOF_PRESENT:
    'Proof of address is required (such as a utility bill or bank statement). Please upload a valid address document.',
};

// Maps a mismatch field to a plain-English fix instruction
const MISMATCH_MESSAGES = {
  fullName:
    'The name on your document does not match the name you entered in the form. Please check and correct your full name.',
  dob:
    'The date of birth on your document does not match what you provided. Please verify your date of birth.',
  address:
    'The address on your document does not match the address you entered. Please provide a document that matches your registered address.',
};

function buildCustomerMessage({ status, ruleResults = [], mismatches = [] }) {
  if (status !== 'NEEDS_INFO') return REVIEW_MESSAGE;

  const lines = [];

  // Collect messages for failed rules
  for (const result of ruleResults) {
    if (!result.passed && RULE_MESSAGES[result.rule]) {
      lines.push(`• ${RULE_MESSAGES[result.rule]}`);
    }
  }

  // Collect messages for HIGH severity mismatches only
  for (const mismatch of mismatches) {
    if (mismatch.severity === 'HIGH' && MISMATCH_MESSAGES[mismatch.field]) {
      lines.push(`• ${MISMATCH_MESSAGES[mismatch.field]}`);
    }
  }

  if (lines.length === 0) {
    // Fallback — NEEDS_INFO but no specific issues identified
    return 'We could not process your application automatically. Please review your submitted information and documents, then try again.';
  }

  return (
    'We were unable to process your application. Please address the following:\n\n' +
    lines.join('\n')
  );
}

module.exports = { buildCustomerMessage };
