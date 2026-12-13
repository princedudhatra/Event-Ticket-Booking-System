require('../src/config/env');
const dns = require('node:dns');
const request = require('supertest');
const mongoose = require('mongoose');

const { app } = require('../src/app');
const User = require('../src/models/user.model');

describe('POST /api/auth/register', () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_TEST_URI || process.env.MONGO_URI;

    if (mongoUri && mongoUri.startsWith('mongodb+srv://')) {
      const current = dns.getServers();
      if (current[0] !== '8.8.8.8' || current[1] !== '1.1.1.1') {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
      }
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

  it('should register a user successfully', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe('john@example.com');
    expect(response.body.data.role).toBe('user');
    expect(response.body.data.passwordHash).toBeUndefined();
    expect(response.body.data.password).toBeUndefined();
  });

  it('should reject missing name', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'john@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(400);
  });

  it('should reject invalid email', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'invalid-email',
      password: 'Password123',
    });

    expect(response.status).toBe(400);
  });

  it('should reject missing password', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
    });

    expect(response.status).toBe(400);
  });

  it('should reject a weak password', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'weak',
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'password' })])
    );
  });

  it('should reject password missing uppercase, lowercase, or number', async () => {
    const noUpper = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    });
    expect(noUpper.status).toBe(400);

    const noNumber = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'PasswordOnly',
    });
    expect(noNumber.status).toBe(400);
  });

  it('should reject name shorter than 2 characters', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'J',
      email: 'john@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('should reject duplicate email registration', async () => {
    const user = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123',
    };

    await request(app).post('/api/auth/register').send(user);

    const response = await request(app).post('/api/auth/register').send(user);

    expect(response.status).toBe(409);
  });

  it('should normalize email to lowercase', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'JOHN@EXAMPLE.COM',
      password: 'Password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.email).toBe('john@example.com');
  });

  it('should not allow public registration as admin', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123',
      role: 'admin',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.role).toBe('user');
  });

  it('should persist the user with a hashed password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123',
    });

    const savedUser = await User.findOne({
      email: 'john@example.com',
    }).select('+passwordHash');

    expect(savedUser).not.toBeNull();
    expect(savedUser.passwordHash).not.toBe('Password123');
    expect(savedUser.passwordHash).toMatch(/^\$2[aby]\$/);
  });
});
