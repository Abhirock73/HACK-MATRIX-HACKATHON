// Synthetic mock data matching docs/api-contract.md — lets the UI be built before the API is ready.
export const mockApplicationNeedsInfo = {
  id: 'mock-1',
  status: 'NEEDS_INFO',
  form: {
    fullName: 'Aman Verma', dob: '2001-03-15', email: 'aman@example.test',
    phone: '9000000002', address: '45 Hill Street, Jaipur', accountType: 'SAVINGS',
  },
  documents: [{ type: 'ID_PROOF', fileName: 'aman-id.txt', uploadedAt: '2026-11-30T10:00:00Z' }],
  ruleResults: [
    { rule: 'AGE_18_PLUS', passed: true, message: 'Applicant is 18 or older' },
    { rule: 'ADDRESS_PROOF_PRESENT', passed: false, message: 'Address proof is missing' },
  ],
  aiResult: {
    extractedFields: { fullName: 'Aman Verma', dob: '2002-03-15', address: null },
    mismatches: [{ field: 'dob', formValue: '2001-03-15', docValue: '2002-03-15', severity: 'HIGH' }],
    riskFlags: [],
    suggestedMessage: 'Please check your date of birth — it does not match your ID — and upload an address proof.',
    confidence: 0.9, model: 'mock', isMock: true,
  },
  history: [{ status: 'NEEDS_INFO', by: 'system', at: '2026-11-30T10:01:00Z' }],
};

export const mockReviewerList = [
  { id: 'mock-2', fullName: 'Riya Sharma', status: 'READY_FOR_REVIEW', riskFlags: [], mismatchCount: 0, updatedAt: '2026-11-30T09:00:00Z' },
  { id: 'mock-3', fullName: 'Test Injection', status: 'READY_FOR_REVIEW', riskFlags: ['POSSIBLE_PROMPT_INJECTION'], mismatchCount: 1, updatedAt: '2026-11-30T09:30:00Z' },
];
