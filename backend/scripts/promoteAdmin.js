/**
 * Promote an existing user to admin (run once per environment).
 *
 * Usage (from backend folder):
 *   node scripts/promoteAdmin.js user@example.com
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/promoteAdmin.js <email>');
  process.exit(1);
}

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase().trim() },
    { role: 'admin', isSuspended: false },
    { new: true }
  ).select('name email role');
  if (!user) {
    console.error('User not found:', email);
    process.exit(1);
  }
  console.log('Admin granted:', user);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
