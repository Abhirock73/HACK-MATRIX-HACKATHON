// TODO (B): verify JWT from "Authorization: Bearer <token>", set req.user = { id, role }.
// Throw AppError('Not authenticated', 401, 'UNAUTHORIZED') if missing/invalid.
module.exports = function requireAuth(req, res, next) {
  next();
};
