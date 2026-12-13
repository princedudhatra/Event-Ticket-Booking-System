const connectDB = require('../config/db');
const { disconnectDB } = require('../config/db');
const { loadEnv } = require('../config/env');
const { ROLES, BOOKING_STATUS } = require('../constants');
const User = require('../models/user.model');
const Event = require('../models/event.model');
const Booking = require('../models/booking.model');
const { hashPassword } = require('../models/auth/password.service');

function daysFromNow(days, hour = 19) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
}

async function seedDatabase() {
  const { nodeEnv } = loadEnv();
  if (nodeEnv === 'production' && !process.argv.includes('--force')) {
    throw new Error('Refusing to seed database in production without --force flag');
  }

  await connectDB();

  try {
    await Promise.all([User.init(), Event.init(), Booking.init()]);
    await Promise.all([
      Booking.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [adminHash, userHash] = await Promise.all([
      hashPassword('Admin@123'),
      hashPassword('User@1234'),
    ]);

    const [adminUser, aaravUser, priyaUser] = await User.create([
      {
        name: 'Admin Showcase',
        email: 'admin@eventhub.com',
        passwordHash: adminHash,
        role: ROLES.ADMIN,
      },
      {
        name: 'Aarav Sharma',
        email: 'aarav@eventhub.com',
        passwordHash: userHash,
        role: ROLES.USER,
      },
      {
        name: 'Priya Patel',
        email: 'priya@eventhub.com',
        passwordHash: userHash,
        role: ROLES.USER,
      },
    ]);

    const events = await Event.create([
      {
        eventCode: 'CONC-2027-01',
        name: 'Arijit Singh Live in Concert',
        description:
          'An unforgettable stadium night featuring Arijit Singh with a 28-piece live symphony orchestra, acoustic unplugged medleys, and synchronized stage visuals under the open sky.',
        venue: 'DY Patil Stadium, Mumbai',
        category: 'concert',
        dateTime: daysFromNow(15, 19),
        ticketPrice: 149.99,
        seatsAvailable: 120,
        createdBy: adminUser._id,
      },
      {
        eventCode: 'CONF-2027-02',
        name: 'Global AI & Cloud Summit 2027',
        description:
          'A full-day engineering conference featuring keynote talks on distributed cloud systems, production LLM architecture, live engineering demos, and hands-on workshops.',
        venue: 'Bangalore International Exhibition Centre',
        category: 'conference',
        dateTime: daysFromNow(25, 9),
        ticketPrice: 299.0,
        seatsAvailable: 75,
        createdBy: adminUser._id,
      },
      {
        eventCode: 'SPRT-2027-03',
        name: 'Premier League T20 Night Final',
        description:
          'Floodlit twenty-over championship showdown featuring top international hitters, live fan zones, pre-match entertainment, and a post-match stadium fireworks display.',
        venue: 'Narendra Modi Stadium, Ahmedabad',
        category: 'sports',
        dateTime: daysFromNow(10, 19),
        ticketPrice: 89.5,
        seatsAvailable: 200,
        createdBy: adminUser._id,
      },
      {
        eventCode: 'THTR-2027-04',
        name: 'The Phantom of the Stage',
        description:
          'An atmospheric evening stage production with live chamber accompaniment, custom period set design, dramatic lighting, and a post-performance cast Q&A session.',
        venue: 'Prithvi Theatre, Mumbai',
        category: 'theatre',
        dateTime: daysFromNow(7, 18),
        ticketPrice: 55.0,
        seatsAvailable: 40,
        createdBy: adminUser._id,
      },
      {
        eventCode: 'OTHR-2027-05',
        name: 'Indie Creators & Street Food Carnival',
        description:
          'An open-air twilight carnival uniting independent makers, artisan street-food kitchens, craft stalls, and live indie acoustic sets under warm festoon string lights.',
        venue: 'Jawaharlal Nehru Stadium Grounds, Delhi',
        category: 'other',
        dateTime: daysFromNow(30, 11),
        ticketPrice: 25.0,
        seatsAvailable: 300,
        createdBy: adminUser._id,
      },
      {
        eventCode: 'CONC-2027-SOLD',
        name: 'Midnight Synthwave Festival',
        description:
          'An analog synthesizer and laser light showcase featuring live electronic headliners, modular rigs, warm-up ambient sets, and immersive arena visuals.',
        venue: 'Phoenix Marketcity Arena, Pune',
        category: 'concert',
        dateTime: daysFromNow(18, 20),
        ticketPrice: 110.0,
        seatsAvailable: 0,
        createdBy: adminUser._id,
      },
      {
        eventCode: 'CONF-2025-PAST',
        name: 'Legacy Web Architecture Expo',
        description:
          'Retrospective summit exploring web platform fundamentals, resilient frontend systems, caching strategies, and lessons from large-scale production migrations.',
        venue: 'Hyderabad Tech Park',
        category: 'conference',
        dateTime: daysFromNow(-30, 10),
        ticketPrice: 75.0,
        seatsAvailable: 50,
        createdBy: adminUser._id,
      },
    ]);

    const eventMap = Object.fromEntries(events.map((event) => [event.eventCode, event]));

    const bookings = await Booking.create([
      {
        user: aaravUser._id,
        event: eventMap['CONC-2027-01']._id,
        tickets: 2,
        totalPrice: Number((eventMap['CONC-2027-01'].ticketPrice * 2).toFixed(2)),
        bookedAt: daysFromNow(-2, 14),
        status: BOOKING_STATUS.CONFIRMED,
      },
      {
        user: aaravUser._id,
        event: eventMap['CONF-2027-02']._id,
        tickets: 1,
        totalPrice: Number((eventMap['CONF-2027-02'].ticketPrice * 1).toFixed(2)),
        bookedAt: daysFromNow(-1, 16),
        status: BOOKING_STATUS.CONFIRMED,
      },
      {
        user: aaravUser._id,
        event: eventMap['THTR-2027-04']._id,
        tickets: 3,
        totalPrice: Number((eventMap['THTR-2027-04'].ticketPrice * 3).toFixed(2)),
        bookedAt: daysFromNow(-3, 12),
        status: BOOKING_STATUS.CANCELLED,
      },
      {
        user: aaravUser._id,
        event: eventMap['CONF-2025-PAST']._id,
        tickets: 1,
        totalPrice: Number((eventMap['CONF-2025-PAST'].ticketPrice * 1).toFixed(2)),
        bookedAt: daysFromNow(-35, 11),
        status: BOOKING_STATUS.CONFIRMED,
      },
      {
        user: priyaUser._id,
        event: eventMap['SPRT-2027-03']._id,
        tickets: 4,
        totalPrice: Number((eventMap['SPRT-2027-03'].ticketPrice * 4).toFixed(2)),
        bookedAt: daysFromNow(-1, 10),
        status: BOOKING_STATUS.CONFIRMED,
      },
      {
        user: priyaUser._id,
        event: eventMap['OTHR-2027-05']._id,
        tickets: 2,
        totalPrice: Number((eventMap['OTHR-2027-05'].ticketPrice * 2).toFixed(2)),
        bookedAt: new Date(),
        status: BOOKING_STATUS.CONFIRMED,
      },
    ]);

    console.log(
      `Seeded showcase data: ${[adminUser, aaravUser, priyaUser].length} users, ${events.length} events, ${bookings.length} bookings.`
    );
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  seedDatabase().catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
}

module.exports = { seedDatabase };
