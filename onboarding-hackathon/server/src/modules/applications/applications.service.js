const mongoose = require('mongoose');
const AppError = require('../../utils/AppError');
const { STATUS, CUSTOMER_EDITABLE, RISK_FLAGS } = require('../../constants/status');
const { verify } = require('../verification');
const Application = require('./application.model');

const FORM_FIELDS = ['fullName', 'dob', 'email', 'phone', 'address', 'accountType'];
const REQUIRED_FOR_SUBMIT = ['fullName', 'dob', 'email', 'phone', 'address'];

// Copy only known form fields (stops users from setting status, customerId, etc.).
function pickForm(input = {}) {
  return FORM_FIELDS.reduce((acc, key) => {
    if (input[key] !== undefined) acc[key] = input[key];
    return acc;
  }, {});
}

// Load an application that belongs to this customer, or 404.
// We return 404 (not 403) for other people's applications so ids can't be probed.
async function getOwned(id, customerId) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Application not found', 404, 'NOT_FOUND');
  const app = await Application.findOne({ _id: id, customerId });
  if (!app) throw new AppError('Application not found', 404, 'NOT_FOUND');
  return app;
}

function assertEditable(app) {
  if (!CUSTOMER_EDITABLE.includes(app.status)) {
    throw new AppError(`Application cannot be changed while it is ${app.status}`, 409, 'INVALID_STATE');
  }
}

async function create(customerId, input) {
  const app = new Application({ customerId, form: pickForm(input) });
  app.setStatus(STATUS.DRAFT, customerId, 'Application created');
  await app.save();
  return app.toPublic();
}

async function listMine(customerId) {
  const apps = await Application.find({ customerId }).sort({ createdAt: -1 });
  return apps.map((a) => a.toPublic());
}

async function update(id, customerId, input) {
  const app = await getOwned(id, customerId);
  assertEditable(app);
  Object.assign(app.form, pickForm(input));
  await app.save();
  return app.toPublic();
}

async function addDocument(id, customerId, { type, fileName, text }) {
  const app = await getOwned(id, customerId);
  assertEditable(app);
  // One document per type: a new upload replaces the old one.
  app.documents = app.documents.filter((d) => d.type !== type);
  app.documents.push({ type, fileName, text, uploadedAt: new Date() });
  await app.save();
  return app.toPublic();
}

// Fallback if verify() ever fails: send to a human with a warning flag. AI never approves.
function fallbackResult(errMessage) {
  return {
    ruleResults: [],
    aiResult: {
      extractedFields: { fullName: null, dob: null, address: null },
      mismatches: [],
      riskFlags: [RISK_FLAGS.AI_UNAVAILABLE],
      suggestedMessage: 'Your application has been sent for manual review.',
      confidence: 0,
      model: 'none',
      isMock: false,
      error: errMessage,
    },
    nextStatus: STATUS.READY_FOR_REVIEW,
  };
}

async function submit(id, customerId) {
  const app = await getOwned(id, customerId);
  assertEditable(app);

  const missing = REQUIRED_FOR_SUBMIT.filter((f) => !app.form[f]);
  if (missing.length) {
    throw new AppError(`Please fill in: ${missing.join(', ')}`, 400, 'VALIDATION_ERROR');
  }

  app.setStatus(STATUS.SUBMITTED, customerId, 'Submitted by customer');
  await app.save();

  let result;
  try {
    result = await verify({
      form: app.form.toObject ? app.form.toObject() : { ...app.form },
      documents: app.documents.map((d) => ({ type: d.type, fileName: d.fileName, text: d.text })),
    });
  } catch (err) {
    console.error('verify() failed:', err.message);
    result = fallbackResult('Verification error');
  }

  // Only these two outcomes are allowed from verification. Anything else goes to a human.
  const allowed = [STATUS.NEEDS_INFO, STATUS.READY_FOR_REVIEW];
  const determinedStatus = result.status || result.nextStatus;
  const nextStatus = allowed.includes(determinedStatus) ? determinedStatus : STATUS.READY_FOR_REVIEW;

  app.ruleResults = result.ruleResults || [];
  app.aiResult = result.aiResult || null;
  app.setStatus(nextStatus, 'system', result.aiResult?.suggestedMessage || '');
  await app.save();
  return app.toPublic();
}

module.exports = { create, listMine, update, addDocument, submit, getOwned };
