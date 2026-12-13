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
} = require('./helpers/testDb');

describe('Full API End-to-End Flow (All Endpoints)', () => {
  beforeAll(async () => {
    await connectTestDb();
    await Promise.all([User.init(), Event.init(), Booking.init()]);
  }, 45000);

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Booking.deleteMany({}),
    ]);
  }, 30000);

  afterAll(async () => {
    await disconnectTestDb();
  }, 30000);

  it('exercises health, auth, events, seat management, and bookings endpoints end-to-end', async () => {
    // 1. Health Check
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('ok');

    // 2. Register a regular user & log in
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'E2E User',
      email: 'e2e.user@example.com',
      password: 'Password123',
    });
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.data.role).toBe('user');

    const userLoginRes = await request(app).post('/api/auth/login').send({
      email: 'e2e.user@example.com',
      password: 'Password123',
    });
    expect(userLoginRes.status).toBe(200);
    const userToken = userLoginRes.body.data.token;
    expect(userToken).toEqual(expect.any(String));

    // 3. Get current authenticated user profile
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe('e2e.user@example.com');

    // 4. Seed an admin account & obtain admin JWT
    const { token: adminToken } = await createTestUser({
      name: 'E2E Admin',
      email: 'e2e.admin@example.com',
      role: 'admin',
    });

    // 5. Admin creates an event
    const createEventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'E2E-CONF-1',
        name: 'Cloud Architecture Summit',
        venue: 'Expo Center',
        category: 'conference',
        dateTime: futureDate(14),
        ticketPrice: 100,
        seatsAvailable: 20,
      });
    expect(createEventRes.status).toBe(201);
    const eventId = createEventRes.body.data._id;

    // 6. List upcoming events
    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.some((e) => e._id === eventId)).toBe(true);

    // 7. Search events
    const searchRes = await request(app)
      .get('/api/events/search?name=Cloud&category=conference&minPrice=50&maxPrice=150')
      .set('Authorization', `Bearer ${userToken}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].eventCode).toBe('E2E-CONF-1');

    // 8. Get single event by ID
    const getByIdRes = await request(app)
      .get(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(getByIdRes.status).toBe(200);
    expect(getByIdRes.body.data.name).toBe('Cloud Architecture Summit');

    // 9. Admin updates event & adds seats
    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 125 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.ticketPrice).toBe(125);

    const addSeatsRes = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 10 });
    expect(addSeatsRes.status).toBe(200);
    expect(addSeatsRes.body.data.seatsAvailable).toBe(30);

    // 10. User books tickets
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });
    expect(bookRes.status).toBe(201);
    expect(bookRes.body.data.totalPrice).toBe(375);
    const bookingId = bookRes.body.data._id;

    // 11. User views own bookings
    const myBookingsRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookingsRes.status).toBe(200);
    expect(myBookingsRes.body.data).toHaveLength(1);
    expect(myBookingsRes.body.data[0].status).toBe('confirmed');

    // 12. User cancels booking & seats are restored
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.status).toBe('cancelled');

    const afterCancelEvent = await request(app)
      .get(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(afterCancelEvent.body.data.seatsAvailable).toBe(30);

    // 13. Admin deletes event
    const deleteRes = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);
  }, 30000);
});
