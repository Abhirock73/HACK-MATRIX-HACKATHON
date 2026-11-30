const { findDoc } = require('../utils');

function calculateAge(dob, today = new Date()) {
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  let age = today.getFullYear() - d.getFullYear();
  const monthDiff = today.getMonth() - d.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d.getDate())) age--;
  return age;
}

function runRules(form = {}, documents = [], today = new Date()) {
  const age = calculateAge(form.dob, today);

  return [
    {
      rule: 'AGE_18_PLUS',
      passed: age !== null && age >= 18,
      message: age === null
        ? 'Date of birth is missing or invalid.'
        : age >= 18 ? 'Applicant is 18 or older.' : 'Applicant is under 18.',
    },
    {
      rule: 'ID_PROOF_PRESENT',
      passed: !!(findDoc(documents, 'ID_PROOF') || findDoc(documents, 'PAN_CARD')),
      message: (findDoc(documents, 'ID_PROOF') || findDoc(documents, 'PAN_CARD')) ? 'ID proof provided.' : 'ID proof is missing.',
    },
    {
      rule: 'ADDRESS_PROOF_PRESENT',
      passed: !!findDoc(documents, 'ADDRESS_PROOF'),
      message: findDoc(documents, 'ADDRESS_PROOF') ? 'Address proof provided.' : 'Address proof is missing.',
    },
  ];
}

module.exports = { runRules, calculateAge };
