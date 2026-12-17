import User from '../models/User.js';

// Creates the admin account from ADMIN_EMAIL and ADMIN_PASSWORD in server/.env,
// only if no user with that email exists yet.
export const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return { status: 'skipped: ADMIN_EMAIL or ADMIN_PASSWORD is missing in server/.env' };
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return { status: `already exists (role: ${existing.role})` };
  }

  // The password is hashed by the pre-save hook in models/User.js
  await User.create({ name: 'Admin', email, password, role: 'admin' });
  return { status: 'created' };
};
