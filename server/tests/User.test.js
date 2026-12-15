import { before, after, beforeEach, afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

import User from '../src/models/User.js';

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());
  await User.syncIndexes();
});

after(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe('User Model', () => {
  it('should create a user with default role and status', async () => {
    const user = await User.create({
      firstName: 'Tahirou',
      lastName: 'Hama',
      email: 'tahirou@example.com',
      password: 'SecurePass123!',
    });

    assert.equal(user.role, 'user');
    assert.equal(user.status, 'active');
    assert.ok(user.createdAt);
    assert.ok(user.updatedAt);
  });

  it('should normalize email addresses', async () => {
    const user = await User.create({
      firstName: 'John',
      lastName: 'Doe',
      email: '  JOHN@EXAMPLE.COM  ',
      password: 'SecurePass123!',
    });

    assert.equal(user.email, 'john@example.com');
  });

  it('should hash passwords before saving', async () => {
    const plainPassword = 'SecurePass123!';

    const user = await User.create({
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
      password: plainPassword,
    });

    assert.notEqual(user.password, plainPassword);
    assert.equal(
      await bcrypt.compare(plainPassword, user.password),
      true
    );
  });

  it('should compare passwords correctly', async () => {
    const user = await User.create({
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
      password: 'SecurePass123!',
    });

    assert.equal(
      await user.comparePassword('SecurePass123!'),
      true
    );

    assert.equal(
      await user.comparePassword('WrongPassword123!'),
      false
    );
  });

  it('should reject duplicate email addresses', async () => {
    const userData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'duplicate@example.com',
      password: 'SecurePass123!',
    };

    await User.create(userData);

    await assert.rejects(
      User.create({
        ...userData,
        firstName: 'Jane',
      }),
      { code: 11000 }
    );
  });

  it('should reject passwords shorter than 8 characters', async () => {
    const user = new User({
      firstName: 'John',
      lastName: 'Doe',
      email: 'short@example.com',
      password: 'short',
    });

    await assert.rejects(user.validate(), {
      name: 'ValidationError',
    });
  });

  it('should reject invalid user roles', async () => {
    const user = new User({
      firstName: 'John',
      lastName: 'Doe',
      email: 'role@example.com',
      password: 'SecurePass123!',
      role: 'superadmin',
    });

    await assert.rejects(user.validate(), {
      name: 'ValidationError',
    });
  });

  it('should reject invalid account statuses', async () => {
    const user = new User({
      firstName: 'John',
      lastName: 'Doe',
      email: 'status@example.com',
      password: 'SecurePass123!',
      status: 'deleted',
    });

    await assert.rejects(user.validate(), {
      name: 'ValidationError',
    });
  });

  it('should exclude passwords from normal query results', async () => {
    await User.create({
      firstName: 'Private',
      lastName: 'User',
      email: 'private@example.com',
      password: 'SecurePass123!',
    });

    const user = await User.findOne({
      email: 'private@example.com',
    });

    assert.ok(user);
    assert.equal(user.password, undefined);
  });

  it('should hash a changed password when saving', async () => {
    const user = await User.create({
      firstName: 'Update',
      lastName: 'Password',
      email: 'update@example.com',
      password: 'InitialPass123!',
    });

    const originalHash = user.password;

    user.password = 'NewSecurePass123!';

    await user.save();

    assert.notEqual(user.password, originalHash);
    assert.equal(
      await bcrypt.compare('NewSecurePass123!', user.password),
      true
    );
  });
});
