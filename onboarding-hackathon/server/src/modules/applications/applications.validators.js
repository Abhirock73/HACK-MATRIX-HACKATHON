const { body, param } = require('express-validator');
const { DOCUMENT_TYPES } = require('../../constants/status');

const ACCOUNT_TYPES = ['SAVINGS'];

// All form fields are optional here (drafts can be partial). Submit checks completeness.
const formRules = [
  body('fullName').optional().trim().isLength({ min: 2, max: 100 }).withMessage('must be 2-100 characters'),
  body('dob')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('must be YYYY-MM-DD')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('must be a real date'),
  body('email').optional().trim().isEmail().withMessage('must be a valid email').toLowerCase(),
  body('phone').optional().trim().matches(/^[6-9]\d{9}$/).withMessage('must be a 10-digit mobile number'),
  body('address').optional().trim().isLength({ min: 5, max: 300 }).withMessage('must be 5-300 characters'),
  body('accountType').optional().isIn(ACCOUNT_TYPES).withMessage(`must be one of ${ACCOUNT_TYPES.join(', ')}`),
];

const idRule = [param('id').isMongoId().withMessage('is not a valid id')];

const documentRules = [
  ...idRule,
  body('type').isIn(Object.values(DOCUMENT_TYPES)).withMessage(`must be one of ${Object.values(DOCUMENT_TYPES).join(', ')}`),
];

module.exports = { formRules, idRule, documentRules };
