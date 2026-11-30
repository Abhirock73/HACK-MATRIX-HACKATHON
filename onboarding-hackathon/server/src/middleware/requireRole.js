// TODO (B): usage requireRole(ROLES.REVIEWER). 403 FORBIDDEN if req.user.role not allowed.
module.exports = (...roles) => (req, res, next) => {
  next();
};
