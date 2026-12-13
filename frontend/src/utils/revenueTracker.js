import { BOOKING_STATUS } from '../constants';
import { getMockBookings } from '../data/mockData';

const BOOKINGS_LEDGER_KEY = 'ticketwave_frontend_booked_v1';

function readLedger() {
  try {
    const raw = localStorage.getItem(BOOKINGS_LEDGER_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLedger(ledger) {
  try {
    localStorage.setItem(BOOKINGS_LEDGER_KEY, JSON.stringify(ledger));
  } catch {
    // Ignore storage quota issues
  }
}

export function recordBookingRevenue(event, tickets) {
  if (!event) return;
  const count = Number(tickets || 0);
  if (count <= 0) return;

  const ledger = readLedger();
  const idKey = event._id;
  const codeKey = event.eventCode?.toUpperCase();

  if (idKey) {
    ledger[idKey] = Math.max(0, Number(ledger[idKey] || 0) + count);
  }
  if (codeKey) {
    ledger[codeKey] = Math.max(0, Number(ledger[codeKey] || 0) + count);
  }
  writeLedger(ledger);
}

export function recordCancellationRevenue(booking) {
  if (!booking?.event) return;
  const count = Number(booking.tickets || 0);
  if (count <= 0) return;

  const ledger = readLedger();
  const idKey = booking.event._id;
  const codeKey = booking.event.eventCode?.toUpperCase();

  if (idKey && ledger[idKey] !== undefined) {
    ledger[idKey] = Math.max(0, Number(ledger[idKey]) - count);
  }
  if (codeKey && ledger[codeKey] !== undefined) {
    ledger[codeKey] = Math.max(0, Number(ledger[codeKey]) - count);
  }
  writeLedger(ledger);
}

export function getEventBookingMetrics(event) {
  if (!event) return { bookedTickets: 0, totalRevenue: 0 };

  const bookings = getMockBookings();
  let mockBookedTickets = 0;
  const eventCode = event.eventCode?.toUpperCase();

  for (const b of bookings) {
    if (b.status !== BOOKING_STATUS.CONFIRMED) continue;
    const matchesId = b.event?._id && b.event._id === event._id;
    const matchesCode = eventCode && b.event?.eventCode?.toUpperCase() === eventCode;
    if (matchesId || matchesCode) {
      mockBookedTickets += Number(b.tickets || 0);
    }
  }

  const ledger = readLedger();
  const ledgerById = event._id ? ledger[event._id] : undefined;
  const ledgerByCode = eventCode ? ledger[eventCode] : undefined;
  const ledgerBookedTickets = ledgerById ?? ledgerByCode ?? 0;

  const explicitBooked =
    typeof event.bookedTickets === 'number' ? event.bookedTickets : 0;

  const bookedTickets = Math.max(explicitBooked, mockBookedTickets, ledgerBookedTickets);
  const totalRevenue = Number((bookedTickets * Number(event.ticketPrice || 0)).toFixed(2));

  return { bookedTickets, totalRevenue };
}

export function getEventTotalRevenue(event) {
  return getEventBookingMetrics(event).totalRevenue;
}
