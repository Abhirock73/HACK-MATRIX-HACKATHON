// Central error formatter. Never leaks stack traces to clients.
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'SERVER_ERROR';
  const message = statusCode === 500 ? 'Something went wrong' : err.message;
  if (statusCode === 500) console.error(err);
  res.status(statusCode).json({ success: false, error: { code, message } });
};
