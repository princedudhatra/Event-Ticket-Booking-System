require('../../src/config/env');
const dns = require('node:dns');
const mongoose = require('mongoose');
const request = require('supertest');
const { app } = require('../../src/app');
const User = require('../../src/models/user.model');
const { hashPassword } = require('../../src/models/auth/password.service');
const { signToken } = require('../../src/utils/jwt');

const DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

async function connectTestDb() {
  const mongoUri = process.env.MONGO_TEST_URI || process.env.MONGO_URI;
  if (mongoUri && mongoUri.startsWith('mongodb+srv://')) {
    const current = dns.getServers();
    if (current[0] !== DNS_SERVERS[0] || current[1] !== DNS_SERVERS[1]) {
      dns.setServers(DNS_SERVERS);
    }
  }
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 20000 });
}

async function disconnectTestDb() {
  await mongoose.disconnect();
}

async function createTestUser({
  name = 'Test User',
  email = 'user@example.com',
  password = 'Password123',
  role = 'user',
} = {}) {
  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
  });

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token, app, request };
}

function futureDate(daysAhead = 7) {
  return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();
}

function pastDate(daysAgo = 3) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

module.exports = {
  connectTestDb,
  disconnectTestDb,
  createTestUser,
  futureDate,
  pastDate,
};
