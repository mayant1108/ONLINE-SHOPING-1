require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const email = process.argv[2]?.trim().toLowerCase();
const uri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/ecommerce';

if (!email) {
  console.log('Usage: npm run make-admin -- user@example.com');
  process.exit(1);
}

(async () => {
  await mongoose.connect(uri);

  const user = await User.findOne({ email });
  if (!user) {
    console.log(`User not found: ${email}`);
    process.exit(1);
  }

  user.isAdmin = true;
  await user.save();

  console.log(`Admin access granted to ${email}`);
  await mongoose.disconnect();
  process.exit(0);
})().catch(async (error) => {
  console.error(error);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error(disconnectError);
  }
  process.exit(1);
});
