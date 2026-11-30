// Usage: requireRole(ROLES.REVIEWER). Must run after requireAuth.
const AppError = require('../utils/AppError');

module.exports = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('You do not have access to this resource', 403, 'FORBIDDEN'));
  }
  return next();
};
