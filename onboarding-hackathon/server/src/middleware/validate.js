// TODO (B): run after express-validator chains; on errors throw AppError(..., 400, 'VALIDATION_ERROR').
module.exports = (req, res, next) => {
  next();
};
