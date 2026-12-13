const request = require('supertest');
const { app } = require('../src/app');
const User = require('../src/models/user.model');
const Event = require('../src/models/event.model');
const Booking = require('../src/models/booking.model');
const {
  connectTestDb,
  disconnectTestDb,
  createTestUser,
  futureDate,
  pastDate,
} = require('./helpers/testDb');

describe('Bookings & Seat Management API', () => {
  let adminToken;
  let userToken;
  let otherUserToken;

  beforeAll(async () => {
    await connectTestDb();
    await Promise.all([User.init(), Event.init(), Booking.init()]);
  }, 30000);

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Booking.deleteMany({}),
    ]);

    const [admin, user1, user2] = await Promise.all([
      createTestUser({ name: 'Admin', email: 'admin@example.com', role: 'admin' }),
      createTestUser({ name: 'Alice', email: 'alice@example.com', role: 'user' }),
      createTestUser({ name: 'Bob', email: 'bob@example.com', role: 'user' }),
    ]);

    adminToken = admin.token;
    userToken = user1.token;
    otherUserToken = user2.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  async function seedEvent(overrides = {}) {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `EV-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        name: 'Symphony Night',
        venue: 'Grand Hall',
        category: 'concert',
        dateTime: futureDate(10),
        ticketPrice: 75,
        seatsAvailable: 10,
        ...overrides,
      });

    return res.body.data;
  }

  describe('POST /api/events/:id/book', () => {
    it('books tickets, decrements seatsAvailable, and snapshots totalPrice', async () => {
      const event = await seedEvent({ ticketPrice: 50, seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(bookRes.status).toBe(201);
      expect(bookRes.body.success).toBe(true);
      expect(bookRes.body.data.tickets).toBe(3);
      expect(bookRes.body.data.totalPrice).toBe(150);
      expect(bookRes.body.data.status).toBe('confirmed');

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.seatsAvailable).toBe(7);

      // Updating event ticketPrice later must not alter existing booking totalPrice
      await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 999 });

      const savedBooking = await Booking.findById(bookRes.body.data._id);
      expect(savedBooking.totalPrice).toBe(150);
    });

    it.each([0, -2, 1.5, 'abc', null])(
      'rejects invalid ticket count (%p) and leaves seats unchanged',
      async (badTickets) => {
        const event = await seedEvent({ seatsAvailable: 10 });

        const res = await request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: badTickets });

        expect(res.status).toBe(400);
        const unchanged = await Event.findById(event._id);
        expect(unchanged.seatsAvailable).toBe(10);
      }
    );

    it('rejects booking when requested tickets exceed seatsAvailable', async () => {
      const event = await seedEvent({ seatsAvailable: 2 });

      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 5 });

      expect(res.status).toBe(400);
      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(2);
    });

    it('rejects unauthenticated booking and handles missing/invalid event ID', async () => {
      const event = await seedEvent({ seatsAvailable: 5 });

      const unauth = await request(app)
        .post(`/api/events/${event._id}/book`)
        .send({ tickets: 1 });
      expect(unauth.status).toBe(401);

      const notFound = await request(app)
        .post('/api/events/507f1f77bcf86cd799439011/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      expect(notFound.status).toBe(404);

      const badId = await request(app)
        .post('/api/events/invalid-id/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      expect(badId.status).toBe(400);
    });

    it('rejects booking for an event in the past', async () => {
      const event = await seedEvent({ dateTime: pastDate(1), seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(10);
    });

    it('prevents overselling under concurrent booking requests', async () => {
      const event = await seedEvent({ seatsAvailable: 5 });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 4 }),
        request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${otherUserToken}`)
          .send({ tickets: 4 }),
      ]);

      const statuses = [res1.status, res2.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 400]);

      const finalEvent = await Event.findById(event._id);
      expect(finalEvent.seatsAvailable).toBe(1);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats and rejects non-admin and invalid seat counts', async () => {
      const event = await seedEvent({ seatsAvailable: 5 });

      const forbidden = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 10 });
      expect(forbidden.status).toBe(403);

      const invalid = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(invalid.status).toBe(400);

      const ok = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 15 });
      expect(ok.status).toBe(200);
      expect(ok.body.data.seatsAvailable).toBe(20);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('returns only the logged-in user bookings', async () => {
      const event = await seedEvent({ seatsAvailable: 20 });

      await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 3 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].tickets).toBe(2);
      expect(res.body.data[0].event.name).toBe('Symphony Night');
    });

    it('allows owner to cancel before event start, restores seats, and rejects double cancel', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.data._id;

      // Non-owner cannot cancel
      const nonOwnerRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(nonOwnerRes.status).toBe(403);

      // Owner cancels
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.status).toBe('cancelled');

      const afterCancelEvent = await Event.findById(event._id);
      expect(afterCancelEvent.seatsAvailable).toBe(10);

      // Double-cancel rejected and seats not restored twice
      const doubleCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(doubleCancel.status).toBe(400);

      const afterDoubleEvent = await Event.findById(event._id);
      expect(afterDoubleEvent.seatsAvailable).toBe(10);
    });

    it('rejects cancellation after the event has started', async () => {
      const event = await seedEvent({ dateTime: futureDate(2), seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.data._id;

      // Move event into the past
      await Event.findByIdAndUpdate(event._id, { dateTime: pastDate(1) });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(400);
      const unchangedEvent = await Event.findById(event._id);
      expect(unchangedEvent.seatsAvailable).toBe(8);
    });

    it('rejects unauthenticated requests and missing/invalid booking IDs', async () => {
      const meUnauth = await request(app).get('/api/bookings/me');
      expect(meUnauth.status).toBe(401);

      const cancelUnauth = await request(app).post('/api/bookings/507f1f77bcf86cd799439011/cancel');
      expect(cancelUnauth.status).toBe(401);

      const cancelNotFound = await request(app)
        .post('/api/bookings/507f1f77bcf86cd799439011/cancel')
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelNotFound.status).toBe(404);

      const cancelBadId = await request(app)
        .post('/api/bookings/bad-id/cancel')
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelBadId.status).toBe(400);
    });
  });
});
