// authLimiter: strict, for login/register (slows password guessing).
// apiLimiter: general limit for the rest of the API.
const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const handler = (req, res) => {
  res.status(429).json({
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' },
  });
};

// Tests send many requests quickly, so limits are off in the test environment.
const skip = () => env.nodeEnv === 'test';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
  skip,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
  skip,
});

module.exports = { authLimiter, apiLimiter };
