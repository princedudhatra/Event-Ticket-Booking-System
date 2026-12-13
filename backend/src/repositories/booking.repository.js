const Booking = require('../models/booking.model');
const { BOOKING_STATUS } = require('../constants');

async function createBooking(payload) {
  return Booking.create(payload);
}

async function findBookingById(id) {
  return Booking.findById(id);
}

async function findBookingsByUser(userId) {
  return Booking.find({ user: userId })
    .populate(
      'event',
      'eventCode name description imageUrl venue category dateTime ticketPrice seatsAvailable'
    )
    .sort({ bookedAt: -1 });
}

/**
 * Atomically transitions a confirmed booking owned by userId to cancelled.
 */
async function markCancelledAtomically(bookingId, userId) {
  return Booking.findOneAndUpdate(
    {
      _id: bookingId,
      user: userId,
      status: BOOKING_STATUS.CONFIRMED,
    },
    { $set: { status: BOOKING_STATUS.CANCELLED } },
    { returnDocument: 'after' }
  ).populate(
    'event',
    'eventCode name description imageUrl venue category dateTime ticketPrice seatsAvailable'
  );
}

module.exports = {
  createBooking,
  findBookingById,
  findBookingsByUser,
  markCancelledAtomically,
};
