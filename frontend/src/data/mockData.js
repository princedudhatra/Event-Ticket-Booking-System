const MOCK_EVENTS_KEY = 'ticketwave_mock_events_v2';
const MOCK_BOOKINGS_KEY = 'ticketwave_mock_bookings_v2';

function daysFromNow(days, hour = 19, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const DEMO_ACCOUNTS = {
  user: {
    id: 'demo-user-1',
    name: 'Aarav Mehta',
    email: 'user@ticketwave.io',
    role: 'user',
    token: 'demo-token-user',
  },
  admin: {
    id: 'demo-admin-1',
    name: 'Priya Sharma',
    email: 'admin@ticketwave.io',
    role: 'admin',
    token: 'demo-token-admin',
  },
};

export const INITIAL_MOCK_EVENTS = [
  {
    _id: 'ev-100',
    eventCode: 'CONC-2027-01',
    name: 'Arijit Singh Live in Concert',
    description:
      'An unforgettable stadium night featuring Arijit Singh with a 28-piece live symphony orchestra, acoustic unplugged medleys, and synchronized stage visuals under the open sky.',
    venue: 'DY Patil Stadium, Mumbai',
    category: 'concert',
    dateTime: daysFromNow(5, 19, 30),
    ticketPrice: 149,
    seatsAvailable: 120,
  },
  {
    _id: 'ev-101',
    eventCode: 'CON-2026',
    name: 'Midnight Synthwave Live',
    description:
      'An analog synth and laser light showcase featuring live electronic sets, modular synthesizers, and immersive 360-degree stage visuals. Doors open 60 minutes prior with curated ambient warm-up sets.',
    venue: 'NSCI Dome, Mumbai',
    category: 'concert',
    dateTime: daysFromNow(6, 20, 0),
    ticketPrice: 75,
    seatsAvailable: 140,
  },
  {
    _id: 'ev-102',
    eventCode: 'TECH-08',
    name: 'Full-Stack Craft & AI Summit',
    description:
      'A full-day engineering conference featuring deep-dive talks on distributed systems, LLM tooling, production web architecture, and interactive workshops led by principal engineers.',
    venue: 'NIMHANS Convention Centre, Bengaluru',
    category: 'conference',
    dateTime: daysFromNow(12, 9, 30),
    ticketPrice: 149,
    seatsAvailable: 42,
  },
  {
    _id: 'ev-103',
    eventCode: 'SPT-404',
    name: 'Premier T20 Night Clash',
    description:
      'Floodlit twenty-over stadium showdown featuring international power-hitters, live fan zones, pre-match entertainment, and a post-match fireworks display under the stadium lights.',
    venue: 'M. Chinnaswamy Stadium, Bengaluru',
    category: 'sports',
    dateTime: daysFromNow(4, 19, 30),
    ticketPrice: 60,
    seatsAvailable: 7,
  },
  {
    _id: 'ev-104',
    eventCode: 'THT-112',
    name: 'The Glass Menagerie — Revival',
    description:
      'An intimate evening stage revival of Tennessee Williams’ classic memory play accompanied by live chamber strings, period set design, and a post-show cast Q&A session.',
    venue: 'Prithvi Theatre, Mumbai',
    category: 'theatre',
    dateTime: daysFromNow(9, 18, 30),
    ticketPrice: 45,
    seatsAvailable: 28,
  },
  {
    _id: 'ev-105',
    eventCode: 'CON-909',
    name: 'Acoustic Sessions Under the Stars',
    description:
      'Unplugged indie-folk and classical fusion performances hosted in an open-air sandstone courtyard, complete with warm lantern lighting and curated acoustic seating.',
    venue: 'Jawahar Kala Kendra, Jaipur',
    category: 'concert',
    dateTime: daysFromNow(15, 19, 0),
    ticketPrice: 55,
    seatsAvailable: 0,
  },
  {
    _id: 'ev-106',
    eventCode: 'TECH-19',
    name: 'Design Systems & Motion Workshop',
    description:
      'Hands-on full-day studio covering scalable design tokens, accessible UI primitives, spring physics, and fluid interface choreography with live code reviews.',
    venue: 'T-Hub Phase 2, Hyderabad',
    category: 'conference',
    dateTime: daysFromNow(18, 10, 0),
    ticketPrice: 120,
    seatsAvailable: 64,
  },
  {
    _id: 'ev-107',
    eventCode: 'SPT-220',
    name: 'National Badminton Open Finals',
    description:
      'Championship singles and doubles finals featuring top-ranked national and international shuttlers competing for the season title in an electric indoor arena.',
    venue: 'Indira Gandhi Indoor Stadium, Delhi',
    category: 'sports',
    dateTime: daysFromNow(22, 16, 0),
    ticketPrice: 35,
    seatsAvailable: 210,
  },
  {
    _id: 'ev-108',
    eventCode: 'OTH-305',
    name: 'Indie Film & Vinyl Pop-Up Night',
    description:
      'Curated independent short-film screenings paired with crate-digging vinyl listening stations, analog soundbars, and an informal director Q&A.',
    venue: 'Alliance Francaise, Pune',
    category: 'other',
    dateTime: daysFromNow(10, 18, 0),
    ticketPrice: 25,
    seatsAvailable: 34,
  },
];

export const INITIAL_MOCK_BOOKINGS = [
  {
    _id: 'bk-500',
    tickets: 2,
    totalPrice: 298,
    status: 'confirmed',
    bookedAt: daysFromNow(-1, 16, 15),
    event: {
      _id: 'ev-100',
      eventCode: 'CONC-2027-01',
      name: 'Arijit Singh Live in Concert',
      venue: 'DY Patil Stadium, Mumbai',
      category: 'concert',
      dateTime: daysFromNow(5, 19, 30),
      ticketPrice: 149,
    },
  },
  {
    _id: 'bk-501',
    tickets: 2,
    totalPrice: 150,
    status: 'confirmed',
    bookedAt: daysFromNow(-2, 14, 20),
    event: {
      _id: 'ev-101',
      eventCode: 'CON-2026',
      name: 'Midnight Synthwave Live',
      venue: 'NSCI Dome, Mumbai',
      category: 'concert',
      dateTime: daysFromNow(6, 20, 0),
      ticketPrice: 75,
    },
  },
  {
    _id: 'bk-502',
    tickets: 1,
    totalPrice: 149,
    status: 'confirmed',
    bookedAt: daysFromNow(-4, 11, 5),
    event: {
      _id: 'ev-102',
      eventCode: 'TECH-08',
      name: 'Full-Stack Craft & AI Summit',
      venue: 'NIMHANS Convention Centre, Bengaluru',
      category: 'conference',
      dateTime: daysFromNow(12, 9, 30),
      ticketPrice: 149,
    },
  },
  {
    _id: 'bk-503',
    tickets: 2,
    totalPrice: 90,
    status: 'cancelled',
    bookedAt: daysFromNow(-6, 17, 45),
    event: {
      _id: 'ev-104',
      eventCode: 'THT-112',
      name: 'The Glass Menagerie — Revival',
      venue: 'Prithvi Theatre, Mumbai',
      category: 'theatre',
      dateTime: daysFromNow(9, 18, 30),
      ticketPrice: 45,
    },
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues in private browsing
  }
}

export function getMockEvents() {
  const existing = safeRead(MOCK_EVENTS_KEY, null);
  if (existing) return existing;
  safeWrite(MOCK_EVENTS_KEY, INITIAL_MOCK_EVENTS);
  return INITIAL_MOCK_EVENTS;
}

export function getMockBookings() {
  const existing = safeRead(MOCK_BOOKINGS_KEY, null);
  if (existing) return existing;
  safeWrite(MOCK_BOOKINGS_KEY, INITIAL_MOCK_BOOKINGS);
  return INITIAL_MOCK_BOOKINGS;
}

export function filterMockEvents(events, filters = {}) {
  const { name, venue, category, startDate, endDate, minPrice, maxPrice, includePast } = filters;
  const now = Date.now();

  return events.filter((ev) => {
    const eventTime = new Date(ev.dateTime).getTime();
    if (includePast !== 'true' && eventTime < now) return false;
    if (
      name &&
      !ev.name.toLowerCase().includes(name.toLowerCase()) &&
      !ev.venue.toLowerCase().includes(name.toLowerCase())
    ) {
      return false;
    }
    if (venue && !ev.venue.toLowerCase().includes(venue.toLowerCase())) return false;
    if (category && ev.category !== category) return false;
    if (startDate && eventTime < new Date(startDate).getTime()) return false;
    if (endDate) {
      const endMs = new Date(endDate).getTime() + 24 * 60 * 60 * 1000 - 1;
      if (eventTime > endMs) return false;
    }
    if (minPrice !== '' && minPrice !== undefined && Number(ev.ticketPrice) < Number(minPrice)) {
      return false;
    }
    if (maxPrice !== '' && maxPrice !== undefined && Number(ev.ticketPrice) > Number(maxPrice)) {
      return false;
    }
    return true;
  });
}

export function mockBookTickets(eventId, tickets) {
  const count = Number(tickets);
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Ticket count must be a whole number of at least 1.');
  }

  const events = getMockEvents();
  const idx = events.findIndex((ev) => ev._id === eventId);
  if (idx === -1) throw new Error('Event not found.');

  const target = events[idx];
  if (new Date(target.dateTime).getTime() <= Date.now()) {
    throw new Error('Past events cannot be booked.');
  }
  if (count > target.seatsAvailable) {
    throw new Error(`Only ${target.seatsAvailable} seats available.`);
  }

  const updatedEvent = { ...target, seatsAvailable: target.seatsAvailable - count };
  const nextEvents = [...events];
  nextEvents[idx] = updatedEvent;
  safeWrite(MOCK_EVENTS_KEY, nextEvents);

  const newBooking = {
    _id: `bk-${Date.now()}`,
    tickets: count,
    totalPrice: Number(target.ticketPrice) * count,
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
    event: {
      _id: updatedEvent._id,
      eventCode: updatedEvent.eventCode,
      name: updatedEvent.name,
      imageUrl: updatedEvent.imageUrl || '',
      venue: updatedEvent.venue,
      category: updatedEvent.category,
      dateTime: updatedEvent.dateTime,
      ticketPrice: updatedEvent.ticketPrice,
    },
  };

  const bookings = getMockBookings();
  safeWrite(MOCK_BOOKINGS_KEY, [newBooking, ...bookings]);
  return newBooking;
}

export function mockCancelBooking(bookingId) {
  const bookings = getMockBookings();
  const idx = bookings.findIndex((b) => b._id === bookingId);
  if (idx === -1) throw new Error('Booking not found.');

  const booking = bookings[idx];
  if (booking.status === 'cancelled') {
    throw new Error('Booking is already cancelled.');
  }
  if (booking.event && new Date(booking.event.dateTime).getTime() <= Date.now()) {
    throw new Error('Cannot cancel a booking after the event has started.');
  }

  const updatedBooking = { ...booking, status: 'cancelled' };
  const nextBookings = [...bookings];
  nextBookings[idx] = updatedBooking;
  safeWrite(MOCK_BOOKINGS_KEY, nextBookings);

  if (booking.event?._id) {
    const events = getMockEvents();
    const evIdx = events.findIndex((ev) => ev._id === booking.event._id);
    if (evIdx !== -1) {
      const nextEvents = [...events];
      nextEvents[evIdx] = {
        ...nextEvents[evIdx],
        seatsAvailable: nextEvents[evIdx].seatsAvailable + booking.tickets,
      };
      safeWrite(MOCK_EVENTS_KEY, nextEvents);
    }
  }

  return updatedBooking;
}

function fileToDataUrl(file) {
  return new Promise((resolve) => {
    if (!file || typeof FileReader === 'undefined') {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export async function mockCreateEvent(payload) {
  const events = getMockEvents();
  const normalizedCode = payload.eventCode.trim().toUpperCase();
  if (events.some((ev) => ev.eventCode.toUpperCase() === normalizedCode)) {
    throw new Error(`Event code "${normalizedCode}" already exists.`);
  }

  const { imageFile, removeImage: _omit, ...rest } = payload;
  const uploadedImageUrl = imageFile ? await fileToDataUrl(imageFile) : '';

  const created = {
    _id: `ev-${Date.now()}`,
    ...rest,
    imageUrl: uploadedImageUrl || rest.imageUrl || '',
    eventCode: normalizedCode,
    ticketPrice: Number(payload.ticketPrice),
    seatsAvailable: Number(payload.seatsAvailable),
  };
  safeWrite(MOCK_EVENTS_KEY, [created, ...events]);
  return created;
}

export async function mockUpdateEvent(id, payload) {
  const events = getMockEvents();
  const idx = events.findIndex((ev) => ev._id === id);
  if (idx === -1) throw new Error('Event not found.');

  const normalizedCode = payload.eventCode.trim().toUpperCase();
  if (events.some((ev) => ev._id !== id && ev.eventCode.toUpperCase() === normalizedCode)) {
    throw new Error(`Event code "${normalizedCode}" already exists.`);
  }

  const { imageFile, removeImage, ...rest } = payload;
  let nextImageUrl = events[idx].imageUrl || '';
  if (removeImage) {
    nextImageUrl = '';
  } else if (imageFile) {
    nextImageUrl = await fileToDataUrl(imageFile);
  }

  const updated = {
    ...events[idx],
    ...rest,
    imageUrl: nextImageUrl,
    eventCode: normalizedCode,
    ticketPrice: Number(payload.ticketPrice),
    seatsAvailable: Number(payload.seatsAvailable),
  };
  const nextEvents = [...events];
  nextEvents[idx] = updated;
  safeWrite(MOCK_EVENTS_KEY, nextEvents);

  const bookings = getMockBookings();
  const syncedBookings = bookings.map((b) =>
    b.event?._id === id
      ? {
          ...b,
          event: {
            ...b.event,
            name: updated.name,
            venue: updated.venue,
            category: updated.category,
            dateTime: updated.dateTime,
            ticketPrice: updated.ticketPrice,
            imageUrl: updated.imageUrl || '',
          },
        }
      : b
  );
  safeWrite(MOCK_BOOKINGS_KEY, syncedBookings);
  return updated;
}

export function mockDeleteEventImage(id) {
  const events = getMockEvents();
  const idx = events.findIndex((ev) => ev._id === id);
  if (idx === -1) throw new Error('Event not found.');
  const nextEvents = [...events];
  nextEvents[idx] = { ...nextEvents[idx], imageUrl: '' };
  safeWrite(MOCK_EVENTS_KEY, nextEvents);

  const bookings = getMockBookings();
  safeWrite(
    MOCK_BOOKINGS_KEY,
    bookings.map((b) =>
      b.event?._id === id ? { ...b, event: { ...b.event, imageUrl: '' } } : b
    )
  );
  return nextEvents[idx];
}

export function mockDeleteEvent(id) {
  const events = getMockEvents();
  safeWrite(
    MOCK_EVENTS_KEY,
    events.filter((ev) => ev._id !== id)
  );
  return { success: true };
}

export function mockAddSeats(id, seats) {
  const count = Number(seats);
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Seats to add must be a whole number of at least 1.');
  }
  const events = getMockEvents();
  const idx = events.findIndex((ev) => ev._id === id);
  if (idx === -1) throw new Error('Event not found.');

  const nextEvents = [...events];
  nextEvents[idx] = {
    ...nextEvents[idx],
    seatsAvailable: nextEvents[idx].seatsAvailable + count,
  };
  safeWrite(MOCK_EVENTS_KEY, nextEvents);
  return nextEvents[idx];
}
