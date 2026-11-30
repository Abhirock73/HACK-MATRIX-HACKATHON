// Auto-seeds initial demo users on startup if no reviewer exists yet.
// Idempotent: safe to run on every startup without duplicating.
const bcrypt = require('bcryptjs');
const { ROLES } = require('../constants/status');
const User = require('../modules/auth/user.model');
const { SALT_ROUNDS } = require('../modules/auth/auth.service');

const DEMO_PASSWORD = 'Demo@1234';

const DEMO_USERS = [
  { name: 'Demo Reviewer', email: 'reviewer@smartonboard.test', role: ROLES.REVIEWER },
  { name: 'Riya Sharma', email: 'riya@smartonboard.test', role: ROLES.CUSTOMER },
  { name: 'Arjun Mehta', email: 'arjun@smartonboard.test', role: ROLES.CUSTOMER },
];

async function autoSeedDemoUsers() {
  try {
    const reviewerCount = await User.countDocuments({ role: ROLES.REVIEWER });
    if (reviewerCount === 0) {
      console.log('🌱 Seeding initial demo accounts into database...');
      const passwordHash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);
      for (const u of DEMO_USERS) {
        await User.updateOne({ email: u.email }, { $set: { ...u, passwordHash } }, { upsert: true });
      }
      console.log('✅ Demo accounts seeded successfully (password: Demo@1234)');
    }
  } catch (err) {
    console.warn('⚠️ Auto-seed check skipped or non-fatal error:', err.message);
  }
}

module.exports = { autoSeedDemoUsers, DEMO_USERS, DEMO_PASSWORD };
