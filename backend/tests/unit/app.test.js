const request = require('supertest');
const { app } = require('../../src/app');
const { validateEnv, parseCorsOrigins } = require('../../src/config/env');

describe('Express App', () => {
  // Health Check Test
  it('should return 200 for health check', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.message).toBe('Event Ticket Booking API is running');
    expect(res.body).toHaveProperty('database');
    expect(res.body).toHaveProperty('uptime');
  });

  // Readiness Check Test
  it('should return 503 for readiness check when database is disconnected', async () => {
    const res = await request(app).get('/api/ready');

    expect(res.status).toBe(503);
    expect(res.body.status).toBe('unavailable');
  });

  // Malformed JSON Test
  it('should return 400 for malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid JSON payload');
  });

  // 404 Route Test
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Route not found');
  });
});

describe('Environment Validation', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('parses comma-separated CORS origins cleanly', () => {
    expect(parseCorsOrigins('https://a.com, https://b.com ')).toEqual([
      'https://a.com',
      'https://b.com',
    ]);
  });

  it('rejects weak or placeholder JWT_SECRET in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/app';
    process.env.JWT_SECRET = 'replace_with_a_strong_random_secret';

    expect(() => validateEnv()).toThrow(/JWT_SECRET/);

    process.env.JWT_SECRET = 'short';
    expect(() => validateEnv()).toThrow(/JWT_SECRET/);
  });

  it('accepts strong configuration in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/app';
    process.env.JWT_SECRET = 'a_very_strong_production_secret_key_12345';

    expect(validateEnv().nodeEnv).toBe('production');
  });
});
