const { BOOKING_STATUS } = require('../constants');
const { AppError } = require('../utils/ApiError');
const eventRepository = require('../repositories/event.repository');
const bookingRepository = require('../repositories/booking.repository');

/**
 * Books tickets for an upcoming event using an atomic seat decrement guard.
 */
async function bookTickets(eventId, userId, tickets) {
  const existingEvent = await eventRepository.findEventById(eventId);
  if (!existingEvent) {
    throw new AppError('Event not found', 404);
  }

  const now = new Date();
  if (existingEvent.dateTime <= now) {
    throw new AppError('Cannot book tickets for an event that has already started', 400);
  }

  const updatedEvent = await eventRepository.decrementSeatsAtomically(eventId, tickets, now);
  if (!updatedEvent) {
    const latest = await eventRepository.findEventById(eventId);
    if (latest && latest.dateTime <= new Date()) {
      throw new AppError('Cannot book tickets for an event that has already started', 400);
    }
    throw new AppError('Not enough seats available', 400);
  }

  const totalPrice = Number((updatedEvent.ticketPrice * tickets).toFixed(2));

  try {
    const booking = await bookingRepository.createBooking({
      user: userId,
      event: eventId,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: BOOKING_STATUS.CONFIRMED,
    });

    return booking;
  } catch (error) {
    // Roll back seat decrement if booking persistence fails unexpectedly.
    await eventRepository.incrementSeatsAtomically(eventId, tickets);
    throw error;
  }
}

/**
 * Adds seats to an existing event atomically (admin operation).
 */
async function addSeats(eventId, seats) {
  const updatedEvent = await eventRepository.incrementSeatsAtomically(eventId, seats);
  if (!updatedEvent) {
    throw new AppError('Event not found', 404);
  }
  return updatedEvent;
}

/**
 * Lists all bookings belonging to the given user.
 */
async function getUserBookings(userId) {
  return bookingRepository.findBookingsByUser(userId);
}

/**
 * Cancels a booking owned by the requesting user before the event starts and restores seats.
 */
async function cancelBooking(bookingId, userId) {
  const booking = await bookingRepository.findBookingById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId) {
    throw new AppError('You are not authorized to cancel this booking', 403);
  }

  if (booking.status === BOOKING_STATUS.CANCELLED) {
    throw new AppError('Booking is already cancelled', 400);
  }

  const event = await eventRepository.findEventById(booking.event);
  if (!event) {
    throw new AppError('Associated event not found', 404);
  }

  if (event.dateTime <= new Date()) {
    throw new AppError('Cannot cancel a booking after the event has started', 400);
  }

  const cancelledBooking = await bookingRepository.markCancelledAtomically(bookingId, userId);
  if (!cancelledBooking) {
    throw new AppError('Booking is already cancelled', 400);
  }

  await eventRepository.incrementSeatsAtomically(booking.event, booking.tickets);

  return cancelledBooking;
}

module.exports = {
  bookTickets,
  addSeats,
  getUserBookings,
  cancelBooking,
};
