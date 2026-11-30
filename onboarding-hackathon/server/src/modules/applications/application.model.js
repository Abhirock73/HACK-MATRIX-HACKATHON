const mongoose = require('mongoose');
const { STATUS, DOCUMENT_TYPES, DECISIONS } = require('../../constants/status');

const { Schema } = mongoose;

const formSchema = new Schema(
  {
    fullName: { type: String, trim: true, default: '' },
    dob: { type: String, trim: true, default: '' }, // 'YYYY-MM-DD'
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    accountType: { type: String, trim: true, default: 'SAVINGS' },
  },
  { _id: false }
);

// We store only the extracted TEXT of a document, never the file itself.
const documentSchema = new Schema(
  {
    type: { type: String, enum: Object.values(DOCUMENT_TYPES), required: true },
    fileName: { type: String, required: true },
    text: { type: String, default: '' },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const historySchema = new Schema(
  {
    status: { type: String, enum: Object.values(STATUS), required: true },
    by: { type: String, required: true }, // user id, or 'system' for automatic changes
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: Object.values(STATUS), default: STATUS.DRAFT, index: true },
    form: { type: formSchema, default: () => ({}) },
    documents: { type: [documentSchema], default: [] },
    // Shapes are owned by the verification module (see verification/index.js).
    ruleResults: { type: Schema.Types.Mixed, default: [] },
    aiResult: { type: Schema.Types.Mixed, default: null },
    reviewerDecision: {
      type: new Schema(
        {
          decision: { type: String, enum: Object.values(DECISIONS) },
          note: String,
          reviewerId: { type: Schema.Types.ObjectId, ref: 'User' },
          decidedAt: Date,
        },
        { _id: false }
      ),
      default: null,
    },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

// Change status AND record it in the audit trail. Always use this, never set status directly.
applicationSchema.methods.setStatus = function setStatus(status, by, note = '') {
  this.status = status;
  this.history.push({ status, by: String(by), note });
};

// API shape. Document text is included only when includeText is true (reviewer detail view).
applicationSchema.methods.toPublic = function toPublic({ includeText = false } = {}) {
  const obj = this.toObject({ versionKey: false });
  return {
    id: obj._id.toString(),
    customerId: obj.customerId.toString(),
    status: obj.status,
    form: obj.form,
    documents: obj.documents.map((d) => ({
      type: d.type,
      fileName: d.fileName,
      uploadedAt: d.uploadedAt,
      ...(includeText ? { text: d.text } : {}),
    })),
    ruleResults: obj.ruleResults,
    aiResult: obj.aiResult,
    reviewerDecision: obj.reviewerDecision,
    history: obj.history,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

module.exports = mongoose.model('Application', applicationSchema);
