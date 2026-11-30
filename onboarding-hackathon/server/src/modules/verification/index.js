// SHARED CONTRACT (owner: C). B calls verify() from the submit service.
// This placeholder returns a valid shape so B can integrate before C finishes.
// C: replace the body with rules → mask → AI extract → validate → compare → message.
const { STATUS } = require('../../constants/status');

/**
 * @param {{ form: object, documents: Array<{type:string,fileName:string,text:string}> }} input
 * @returns {Promise<{ruleResults:Array, aiResult:object, nextStatus:string}>}
 * Must never throw — on failure return READY_FOR_REVIEW with a risk flag.
 */
async function verify({ form, documents }) {
  return {
    ruleResults: [],
    aiResult: {
      extractedFields: { fullName: null, dob: null, address: null },
      mismatches: [],
      riskFlags: [],
      suggestedMessage: 'Your application has been sent for review.',
      confidence: 1,
      model: 'placeholder',
      isMock: true,
    },
    nextStatus: STATUS.READY_FOR_REVIEW,
  };
}

module.exports = { verify };
