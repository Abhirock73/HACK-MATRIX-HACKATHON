const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const AppError = require('../../utils/AppError');
const { ROLES } = require('../../constants/status');
const User = require('./user.model');

const SALT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

// Public sign-up always creates a customer. Reviewers are created by the seed script only.
async function register({ name, email, password }) {
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new AppError('An account with this email already exists', 400, 'VALIDATION_ERROR');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, role: ROLES.CUSTOMER });
  return { user: user.toPublic(), token: signToken(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  // Same message for "no user" and "wrong password" so attackers can't find valid emails.
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new AppError('Invalid email or password', 401, 'UNAUTHORIZED');

  return { user: user.toPublic(), token: signToken(user) };
}

module.exports = { register, login, SALT_ROUNDS };
