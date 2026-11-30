// Creates demo users (synthetic data only). Safe to run many times.
// Usage: npm run seed
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const { ROLES } = require('../src/constants/status');
const User = require('../src/modules/auth/user.model');
const { SALT_ROUNDS } = require('../src/modules/auth/auth.service');

const DEMO_PASSWORD = 'Demo@1234';

const users = [
  { name: 'Demo Reviewer', email: 'reviewer@smartonboard.test', role: ROLES.REVIEWER },
  { name: 'Riya Sharma', email: 'riya@smartonboard.test', role: ROLES.CUSTOMER },
  { name: 'Arjun Mehta', email: 'arjun@smartonboard.test', role: ROLES.CUSTOMER },
];

async function seed() {
  await connectDB();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);

  for (const u of users) {
    // upsert = create if missing, update if it exists. No duplicates on re-run.
    await User.updateOne({ email: u.email }, { $set: { ...u, passwordHash } }, { upsert: true });
  }

  console.log('\nDemo logins (password for all: %s)', DEMO_PASSWORD);
  users.forEach((u) => console.log(`  ${u.role.padEnd(8)}  ${u.email}`));
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
