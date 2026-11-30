// Central error formatter. Never leaks stack traces to clients.
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let code = typeof err.code === 'string' ? err.code : 'SERVER_ERROR';
  let { message } = err;

  // Bad JSON body sent by the client.
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Request body is not valid JSON';
  }

  // MongoDB duplicate key (for example the same email twice).
  if (err.code === 11000) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'This record already exists';
  }

  if (statusCode >= 500) {
    console.error(err);
    message = 'Something went wrong';
    code = 'SERVER_ERROR';
  }

  res.status(statusCode).json({ success: false, error: { code, message } });
};
