/**
 * One-time: set role: "user" on accounts missing the role field.
 * Run from backend/: node scripts/backfillUserRoles.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const result = await User.updateMany(
    { $or: [{ role: { $exists: false } }, { role: null }] },
    { $set: { role: 'user' } }
  );
  console.log('Backfill complete:', result.modifiedCount, 'users updated');
  await mongoose.disconnect();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
