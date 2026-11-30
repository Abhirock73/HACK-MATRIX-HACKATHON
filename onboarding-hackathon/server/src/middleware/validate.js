// Runs after express-validator chains. Turns the first error into a VALIDATION_ERROR.
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const first = errors.array({ onlyFirstError: true })[0];
  const field = first.path ? `${first.path}: ` : '';
  return next(new AppError(`${field}${first.msg}`, 400, 'VALIDATION_ERROR'));
};
