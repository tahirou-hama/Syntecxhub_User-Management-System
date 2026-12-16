import mongoose from 'mongoose';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

import connectDB from '../config/db.js';
import User from '../models/User.js';

const rl = readline.createInterface({ input, output });

const ask = async (question) => (await rl.question(question)).trim();

const recoverAdmin = async () => {
  try {
    const password = process.env.ADMIN_RECOVERY_PASSWORD;

    if (!password || password.length < 12) {
      throw new Error(
        'A new administrator password of at least 12 characters is required.',
      );
    }

    await connectDB();

    const admins = await User.find({ role: 'admin' })
      .select('firstName lastName email status')
      .lean();

    console.log('\n========== EXISTING ADMINISTRATORS ==========');

    if (admins.length === 0) {
      console.log('No administrator accounts found.');
    } else {
      admins.forEach((admin, index) => {
        console.log(
          `${index + 1}. ${admin.firstName} ${admin.lastName} | ${admin.email} | ${admin.status}`,
        );
      });
    }

    console.log('\n1. Recover an existing administrator');
    console.log('2. Create a new administrator');

    const choice = await ask('\nSelect an option (1 or 2): ');
    const email = (await ask('Administrator email: ')).toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please provide a valid email address.');
    }

    const existingUser = await User.findOne({ email }).select('+password');

    if (choice === '1') {
      if (!existingUser || existingUser.role !== 'admin') {
        throw new Error(
          'No administrator account exists with that email address.',
        );
      }

      const confirmation = await ask(
        `Type RESET to reset the password for ${email}: `,
      );

      if (confirmation !== 'RESET') {
        console.log('Password recovery cancelled.');
        return;
      }

      existingUser.password = password;
      existingUser.status = 'active';

      await existingUser.save();

      console.log('\nAdministrator password reset successfully.');
      console.log(`Email: ${existingUser.email}`);
    } else if (choice === '2') {
      if (existingUser) {
        throw new Error(
          'An account with this email already exists. Existing accounts will not be promoted automatically.',
        );
      }

      const firstName = await ask('First name: ');
      const lastName = await ask('Last name: ');

      const confirmation = await ask(
        `Type CREATE to create administrator ${email}: `,
      );

      if (confirmation !== 'CREATE') {
        console.log('Administrator creation cancelled.');
        return;
      }

      const admin = await User.create({
        firstName,
        lastName,
        email,
        password,
        role: 'admin',
        status: 'active',
      });

      console.log('\nAdministrator created successfully.');
      console.log(`Email: ${admin.email}`);
    } else {
      throw new Error('Invalid selection.');
    }
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

recoverAdmin().catch((error) => {
  console.error('\nAdministrator recovery failed:', error.message);
  process.exitCode = 1;
});
