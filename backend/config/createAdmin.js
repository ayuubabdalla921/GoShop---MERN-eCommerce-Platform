const User = require('../models/userModel');

/**
 * Ensure that at least one admin user exists.
 * Uses ADMIN_EMAIL / ADMIN_PASSWORD (and optional ADMIN_NAME) from the environment.
 */
const ensureDefaultAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Administrator';

  if (!adminEmail || !adminPassword) {
    console.warn(
      'ADMIN_EMAIL or ADMIN_PASSWORD is missing. Skipping default admin creation.'
    );
    return;
  }

  const existingUser = await User.findOne({ email: adminEmail }).select('+password');

  if (!existingUser) {
    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Default admin user created for ${adminEmail}`);
    return;
  }

  let updated = false;

  if (existingUser.role !== 'admin') {
    existingUser.role = 'admin';
    updated = true;
  }

  // Update password only if ADMIN_RESET_PASSWORD flag is set (optional)
  if (process.env.ADMIN_RESET_PASSWORD === 'true') {
    existingUser.password = adminPassword;
    updated = true;
  }

  if (updated) {
    await existingUser.save();
    console.log(`Admin user updated for ${adminEmail}`);
  } else {
    console.log(`Admin user already configured for ${adminEmail}`);
  }
};

module.exports = ensureDefaultAdmin;
