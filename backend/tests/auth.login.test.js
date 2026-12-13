require('../src/config/env');
const dns = require('node:dns');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const mongoose = require('mongoose');

const { app } = require('../src/app');
const User = require('../src/models/user.model');
const { hashPassword } = require('../src/models/auth/password.service');

describe('POST /api/auth/login & GET /api/auth/me', () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_TEST_URI || process.env.MONGO_URI;

    if (mongoUri && mongoUri.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }

    await mongoose.connect(mongoUri);
    await User.init();
  }, 15000);

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  const registerPayload = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    password: 'Password123',
  };

  it('should log in a registered user and return a JWT token', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);

    const res = await request(app).post('/api/auth/login').send({
      email: 'JANE@EXAMPLE.COM',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'user',
    });
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('should reject login with wrong password', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);

    const res = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'WrongPassword123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject login for unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject login with invalid payload', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-an-email',
      password: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should return current user profile on GET /api/auth/me with valid token', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'Password123',
    });

    const token = loginRes.body.data.token;
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.success).toBe(true);
    expect(meRes.body.data).toMatchObject({
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'user',
    });
  });

  it('should reject GET /api/auth/me without Authorization header', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject GET /api/auth/me with invalid or expired token', async () => {
    const invalidRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not.a.valid.token');
    expect(invalidRes.status).toBe(401);

    const expiredToken = jwt.sign(
      { sub: new mongoose.Types.ObjectId().toString(), email: 'jane@example.com', role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body.success).toBe(false);
  });

  it('should reject GET /api/auth/me when the user account no longer exists', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'Password123',
    });

    await User.deleteMany({});

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);

    expect(meRes.status).toBe(401);
    expect(meRes.body.success).toBe(false);
  });

  it('should authenticate an admin user and expose role "admin" in login and /me', async () => {
    const passwordHash = await hashPassword('AdminPass123');
    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPass123',
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.role).toBe('admin');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.role).toBe('admin');
  });
});
