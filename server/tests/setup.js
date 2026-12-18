import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';
import { RevokedToken } from '../src/models/RevokedToken.js';
import { User } from '../src/models/User.js';

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/hiretrack_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await connectDB(TEST_DB_URI);
  }
  await Promise.all([User.init(), Application.init(), RevokedToken.init()]);
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Application.deleteMany({}),
    RevokedToken.deleteMany({}),
  ]);
});

afterAll(async () => {
  await disconnectDB();
});
