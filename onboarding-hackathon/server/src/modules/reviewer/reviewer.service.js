const mongoose = require('mongoose');
const AppError = require('../../utils/AppError');
const { STATUS, DECISIONS } = require('../../constants/status');
const Application = require('../applications/application.model');

// What each human decision does to the status.
const DECISION_TO_STATUS = {
  [DECISIONS.APPROVE]: STATUS.APPROVED,
  [DECISIONS.REJECT]: STATUS.REJECTED,
  [DECISIONS.REQUEST_INFO]: STATUS.NEEDS_INFO,
};

async function getById(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Application not found', 404, 'NOT_FOUND');
  const app = await Application.findById(id);
  if (!app) throw new AppError('Application not found', 404, 'NOT_FOUND');
  return app;
}

// Short list view for the dashboard.
async function list({ status } = {}) {
  const filter = status ? { status } : { status: { $ne: STATUS.DRAFT } };
  const apps = await Application.find(filter).sort({ updatedAt: -1 }).limit(200);
  return apps.map((a) => ({
    id: a._id.toString(),
    fullName: a.form?.fullName || '',
    status: a.status,
    riskFlags: a.aiResult?.riskFlags || [],
    mismatchCount: a.aiResult?.mismatches?.length || 0,
    updatedAt: a.updatedAt,
  }));
}

async function getDetail(id) {
  const app = await getById(id);
  return app.toPublic({ includeText: true });
}

async function decide(id, reviewerId, { decision, note = '' }) {
  const app = await getById(id);
  if (app.status !== STATUS.READY_FOR_REVIEW) {
    throw new AppError(`Decisions are only allowed in READY_FOR_REVIEW (current: ${app.status})`, 409, 'INVALID_STATE');
  }

  app.reviewerDecision = { decision, note, reviewerId, decidedAt: new Date() };
  app.setStatus(DECISION_TO_STATUS[decision], reviewerId, note);
  await app.save();
  return app.toPublic({ includeText: true });
}

module.exports = { list, getDetail, decide };
