'use strict';

const { STATUS, RISK_FLAGS }         = require('../../constants/status');
const { runRules }                   = require('./rules/rules.engine');
const { detectInjection }            = require('./ai/injectionDetector');
const { maskPersonalData }           = require('./ai/mask');
const { extractFields, getAiInfo }   = require('./ai/llmClient');
const { extractWithValidation }      = require('./ai/outputSchema');
const { compareFields }              = require('./compare/compare');
const { buildCustomerMessage }       = require('./message');
const { findDoc }                    = require('./utils');

const FALLBACK = (flags = []) => ({
  status: STATUS.READY_FOR_REVIEW,
  nextStatus: STATUS.READY_FOR_REVIEW,
  ruleResults: [],
  aiResult: {
    extractedFields: { fullName: null, dob: null, address: null },
    extracted:       { fullName: null, dob: null, address: null },
    mismatches:      [],
    riskFlags:       flags,
    flags,
    suggestedMessage: 'Your application has been sent for review. A bank reviewer will make the final decision.',
    customerMessage:  'Your application has been sent for review. A bank reviewer will make the final decision.',
    confidence:      0,
    model:           'unavailable',
    isMock:          true,
  },
});

/**
 * Main verification pipeline.
 * @param {{ form: object, documents: Array<{type:string,fileName:string,text:string}> }} input
 * @returns {Promise<{ status, ruleResults, aiResult }>}
 * Never throws — on any unexpected error returns READY_FOR_REVIEW with AI_UNAVAILABLE.
 */
async function verify({ form = {}, documents = [] }) {
  try {
    const { model, isMock } = getAiInfo();
    const flags = [];

    // ── Step 1: Rules engine ──────────────────────────────────────────────────
    const ruleResults = runRules(form, documents);

    // ── Step 2: Prompt injection check on all document text ───────────────────
    for (const doc of documents) {
      if (doc && doc.text) {
        const { flagged } = detectInjection(doc.text);
        if (flagged && !flags.includes(RISK_FLAGS.POSSIBLE_PROMPT_INJECTION)) {
          flags.push(RISK_FLAGS.POSSIBLE_PROMPT_INJECTION);
        }
      }
    }

    // ── Step 3: AI extract — ID proof (or PAN card) ──────────────────────────
    const idDoc      = findDoc(documents, 'ID_PROOF') || findDoc(documents, 'PAN_CARD');
    const idResult   = idDoc
      ? await extractWithValidation(() =>
          extractFields(idDoc.type, maskPersonalData(idDoc.text || ''))
        )
      : { ok: false, flag: 'NO_DOCUMENT' };

    // ── Step 4: AI extract — Address proof ────────────────────────────────────
    const addrDoc    = findDoc(documents, 'ADDRESS_PROOF');
    const addrResult = addrDoc
      ? await extractWithValidation(() =>
          extractFields('ADDRESS_PROOF', maskPersonalData(addrDoc.text || ''))
        )
      : { ok: false, flag: 'NO_DOCUMENT' };

    // Collect AI pipeline flags
    if (!idResult.ok   && idResult.flag   && idResult.flag !== 'NO_DOCUMENT') flags.push(idResult.flag);
    if (!addrResult.ok && addrResult.flag && addrResult.flag !== 'NO_DOCUMENT') flags.push(addrResult.flag);

    // Merge extracted fields — ID proof takes priority for name/dob; address proof for address
    const extracted = {
      fullName:     (idResult.ok   && idResult.data.fullName)   || (addrResult.ok && addrResult.data.fullName)   || null,
      dob:          (idResult.ok   && idResult.data.dob)         || (addrResult.ok && addrResult.data.dob)         || null,
      address:      (addrResult.ok && addrResult.data.address)   || (idResult.ok   && idResult.data.address)       || null,
      documentType: (idResult.ok   && idResult.data.documentType) || null,
    };

    const confidence = (() => {
      const scores = [];
      if (idResult.ok   && typeof idResult.data.confidence   === 'number') scores.push(idResult.data.confidence);
      if (addrResult.ok && typeof addrResult.data.confidence === 'number') scores.push(addrResult.data.confidence);
      if (scores.length === 0) return 0;
      return parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2));
    })();

    if (confidence > 0 && confidence < 0.5) flags.push(RISK_FLAGS.LOW_CONFIDENCE);

    // ── Step 5: Compare form vs extracted ────────────────────────────────────
    const present = { id: !!idDoc, address: !!addrDoc };
    const mismatches = compareFields(form, extracted, present);

    // ── Step 6: Determine status ──────────────────────────────────────────────
    const anyRuleFailed   = ruleResults.some((r) => !r.passed);
    const anyHighMismatch = mismatches.some((m) => m.severity === 'HIGH');
    const status = anyRuleFailed || anyHighMismatch
      ? STATUS.NEEDS_INFO
      : STATUS.READY_FOR_REVIEW;

    // ── Step 7: Build customer message ────────────────────────────────────────
    const customerMessage = buildCustomerMessage({ status, ruleResults, mismatches });

    return {
      status,
      nextStatus: status,
      ruleResults,
      aiResult: {
        extractedFields: extracted,
        extracted,
        mismatches,
        riskFlags: flags,
        flags,
        suggestedMessage: customerMessage,
        customerMessage,
        confidence,
        model,
        isMock,
      },
    };
  } catch (err) {
    console.error('[verify] Unexpected error in verification pipeline:', err);
    return FALLBACK([RISK_FLAGS.AI_UNAVAILABLE]);
  }
}

module.exports = { verify };
