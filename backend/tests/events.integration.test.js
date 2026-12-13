const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { app } = require('../src/app');
const { EVENT_IMAGES_DIR } = require('../src/middlewares/upload.middleware');
const User = require('../src/models/user.model');
const Event = require('../src/models/event.model');
const {
  connectTestDb,
  disconnectTestDb,
  createTestUser,
  futureDate,
  pastDate,
} = require('./helpers/testDb');

describe('Events API (/api/events)', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    await connectTestDb();
    await Promise.all([User.init(), Event.init()]);
  }, 30000);

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Event.deleteMany({})]);
    const admin = await createTestUser({
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
    });
    const regular = await createTestUser({
      name: 'Regular User',
      email: 'regular@example.com',
      role: 'user',
    });
    adminToken = admin.token;
    userToken = regular.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  const buildEvent = (overrides = {}) => ({
    eventCode: 'CONF-2026',
    name: 'Global Tech Summit',
    venue: 'Convention Center',
    category: 'conference',
    dateTime: futureDate(10),
    ticketPrice: 120,
    seatsAvailable: 100,
    ...overrides,
  });

  describe('POST /api/events', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/events').send(buildEvent());
      expect(res.status).toBe(401);
    });

    it('rejects non-admin users with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(buildEvent());

      expect(res.status).toBe(403);
    });

    it('allows admin to create an event and normalizes eventCode to uppercase', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'conf-2026' }));

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.eventCode).toBe('CONF-2026');
      expect(res.body.data.seatsAvailable).toBe(100);
    });

    it('rejects duplicate eventCode with 409', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'DUP-01' }));

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'dup-01', name: 'Other Event' }));

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid payload (negative price or fractional seats)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ ticketPrice: -5, seatsAvailable: 2.5 }));

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/events', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('returns only upcoming events sorted by dateTime ascending', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'PAST-1', name: 'Past Show', dateTime: pastDate(2) }));

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'FUT-2', name: 'Later Event', dateTime: futureDate(15) }));

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'FUT-1', name: 'Sooner Event', dateTime: futureDate(3) }));

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data.map((e) => e.eventCode)).toEqual(['FUT-1', 'FUT-2']);

      const allRes = await request(app)
        .get('/api/events?includePast=true')
        .set('Authorization', `Bearer ${userToken}`);

      expect(allRes.status).toBe(200);
      expect(allRes.body.data).toHaveLength(3);
      expect(allRes.body.data.map((e) => e.eventCode)).toEqual(['PAST-1', 'FUT-1', 'FUT-2']);
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns event details for authenticated users and handles invalid/missing IDs', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'GET-01' }));

      const eventId = created.body.data._id;

      const unauth = await request(app).get(`/api/events/${eventId}`);
      expect(unauth.status).toBe(401);

      const ok = await request(app)
        .get(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(ok.status).toBe(200);
      expect(ok.body.data.eventCode).toBe('GET-01');

      const badId = await request(app)
        .get('/api/events/not-a-valid-id')
        .set('Authorization', `Bearer ${userToken}`);
      expect(badId.status).toBe(400);

      const missing = await request(app)
        .get('/api/events/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${userToken}`);
      expect(missing.status).toBe(404);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const events = [
        buildEvent({
          eventCode: 'ROCK-1',
          name: 'Midnight Rock Fest',
          venue: 'Madison Arena',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 85,
        }),
        buildEvent({
          eventCode: 'TECH-1',
          name: 'AI Developers Conf',
          venue: 'Silicon Hall',
          category: 'conference',
          dateTime: futureDate(12),
          ticketPrice: 250,
        }),
        buildEvent({
          eventCode: 'SPORT-1',
          name: 'City Finals Cup',
          venue: 'Grand Stadium',
          category: 'sports',
          dateTime: futureDate(20),
          ticketPrice: 45,
        }),
      ];

      for (const ev of events) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(ev);
      }
    });

    it('filters by name, venue, category, price range, and date range', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=rock')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.data).toHaveLength(1);
      expect(byName.body.data[0].eventCode).toBe('ROCK-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=silicon')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.body.data.map((e) => e.eventCode)).toEqual(['TECH-1']);

      const byCategory = await request(app)
        .get('/api/events/search?category=sports')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.body.data.map((e) => e.eventCode)).toEqual(['SPORT-1']);

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=50&maxPrice=100')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.body.data.map((e) => e.eventCode)).toEqual(['ROCK-1']);

      const byDate = await request(app)
        .get(`/api/events/search?startDate=${encodeURIComponent(futureDate(8))}&endDate=${encodeURIComponent(futureDate(15))}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.body.data.map((e) => e.eventCode)).toEqual(['TECH-1']);

      const unauthSearch = await request(app).get('/api/events/search?name=rock');
      expect(unauthSearch.status).toBe(401);

      const badSearch = await request(app)
        .get('/api/events/search?minPrice=abc')
        .set('Authorization', `Bearer ${userToken}`);
      expect(badSearch.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    it('allows admin to update an event and rejects duplicate eventCode', async () => {
      const e1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'EV-01' }));

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'EV-02' }));

      const id1 = e1.body.data._id;

      const conflict = await request(app)
        .put(`/api/events/${id1}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EV-02' });
      expect(conflict.status).toBe(409);

      const updated = await request(app)
        .put(`/api/events/${id1}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EV-01', name: 'Updated Summit', ticketPrice: 150 });
      expect(updated.status).toBe(200);
      expect(updated.body.data.name).toBe('Updated Summit');
      expect(updated.body.data.ticketPrice).toBe(150);
    });

    it('rejects non-admin update/delete with 403 and allows admin delete', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildEvent({ eventCode: 'DEL-01' }));
      const id = created.body.data._id;

      const forbiddenDel = await request(app)
        .delete(`/api/events/${id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenDel.status).toBe(403);

      const deleted = await request(app)
        .delete(`/api/events/${id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleted.status).toBe(200);

      const notFound = await request(app)
        .get(`/api/events/${id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(notFound.status).toBe(404);
    });

    it('uploads, replaces, serves, and deletes event images in event-title-images via multer', async () => {
      const tinyPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      );

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('eventCode', 'IMG-01')
        .field('name', 'Image Upload Event')
        .field('venue', 'Main Stage')
        .field('category', 'concert')
        .field('dateTime', futureDate(14))
        .field('ticketPrice', '95')
        .field('seatsAvailable', '50')
        .attach('image', tinyPng, { filename: 'cover.png', contentType: 'image/png' });

      expect(created.status).toBe(201);
      const firstImageUrl = created.body.data.imageUrl;
      expect(firstImageUrl).toMatch(/^\/event-title-images\/.+\.png$/);

      const firstFilePath = path.join(EVENT_IMAGES_DIR, path.basename(firstImageUrl));
      expect(fs.existsSync(firstFilePath)).toBe(true);

      const staticRes = await request(app).get(firstImageUrl);
      expect(staticRes.status).toBe(200);

      const updated = await request(app)
        .put(`/api/events/${created.body.data._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .field('name', 'Updated Image Event')
        .attach('image', tinyPng, { filename: 'cover-two.png', contentType: 'image/png' });

      expect(updated.status).toBe(200);
      const secondImageUrl = updated.body.data.imageUrl;
      expect(secondImageUrl).toMatch(/^\/event-title-images\/.+\.png$/);
      expect(secondImageUrl).not.toBe(firstImageUrl);

      const secondFilePath = path.join(EVENT_IMAGES_DIR, path.basename(secondImageUrl));
      expect(fs.existsSync(secondFilePath)).toBe(true);

      const removedImg = await request(app)
        .delete(`/api/events/${created.body.data._id}/image`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(removedImg.status).toBe(200);
      expect(removedImg.body.data.imageUrl).toBe('');

      // Wait briefly for async fs.unlink cleanup
      await new Promise((r) => setTimeout(r, 150));
      expect(fs.existsSync(secondFilePath)).toBe(false);
    });
  });
});
