const { body, param, query } = require('express-validator');
const { STATUS, DECISIONS } = require('../../constants/status');

const idRule = [param('id').isMongoId().withMessage('is not a valid id')];

const listRules = [
  query('status').optional().isIn(Object.values(STATUS)).withMessage('is not a valid status'),
];

const decisionRules = [
  ...idRule,
  body('decision').isIn(Object.values(DECISIONS)).withMessage('must be APPROVE, REJECT or REQUEST_INFO'),
  body('note').optional().isString().trim().isLength({ max: 500 }).withMessage('must be at most 500 characters'),
  // A reason is required when the customer is rejected or asked for more info.
  body('note')
    .if(body('decision').isIn([DECISIONS.REJECT, DECISIONS.REQUEST_INFO]))
    .trim()
    .notEmpty()
    .withMessage('is required for REJECT and REQUEST_INFO'),
];

module.exports = { idRule, listRules, decisionRules };
