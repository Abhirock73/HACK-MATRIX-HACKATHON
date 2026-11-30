// UI constants. Values must match server/src/constants/status.js.
export const ROLES = { CUSTOMER: 'customer', REVIEWER: 'reviewer' };

export const STATUS_META = {
  DRAFT: { label: 'Draft', className: 'bg-slate-100 text-slate-700' },
  SUBMITTED: { label: 'Checking', className: 'bg-indigo-100 text-indigo-700' },
  NEEDS_INFO: { label: 'Needs info', className: 'bg-amber-100 text-amber-800' },
  READY_FOR_REVIEW: { label: 'Under review', className: 'bg-blue-100 text-blue-700' },
  APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-700' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
};

// The customer may edit / upload / submit only in these statuses.
export const EDITABLE_STATUSES = ['DRAFT', 'NEEDS_INFO'];

export const DOCUMENT_TYPES = [
  { type: 'ID_PROOF', label: 'ID proof', hint: 'Shows your name and date of birth' },
  { type: 'ADDRESS_PROOF', label: 'Address proof', hint: 'Shows your current address' },
  { type: 'PAN_CARD', label: 'PAN card', hint: 'Shows your Permanent Account Number and photo' },
];

export const getDocumentLabel = (type) => {
  const match = DOCUMENT_TYPES.find((d) => d.type === type);
  return match ? match.label : type.replace(/_/g, ' ');
};

export const FIELD_LABELS = {
  fullName: 'Full name',
  dob: 'Date of birth',
  email: 'Email',
  phone: 'Mobile number',
  address: 'Address',
  accountType: 'Account type',
};

export const RISK_FLAG_LABELS = {
  POSSIBLE_PROMPT_INJECTION: 'Suspicious text in document',
  LOW_CONFIDENCE: 'AI not confident',
  AI_UNAVAILABLE: 'AI check unavailable',
  INVALID_AI_OUTPUT: 'AI output invalid',
};

export const SEVERITY_CLASS = {
  HIGH: 'bg-red-100 text-red-700',
  MEDIUM: 'bg-amber-100 text-amber-800',
  LOW: 'bg-slate-100 text-slate-700',
};

// Where each role lands after login.
export const homeFor = (role) => (role === ROLES.REVIEWER ? '/reviewer' : '/status');

export const formatDate = (value) => (value ? new Date(value).toLocaleString() : '—');
