const bookingService = require('../services/booking.service');

async function book(req, res, next) {
  try {
    const booking = await bookingService.bookTickets(
      req.params.id,
      req.user.id,
      req.body.tickets
    );

    res.status(201).json({
      success: true,
      message: 'Tickets booked successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

async function addSeats(req, res, next) {
  try {
    const event = await bookingService.addSeats(req.params.id, req.body.seats);

    res.status(200).json({
      success: true,
      message: 'Seats added successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
}

async function cancel(req, res, next) {
  try {
    const booking = await bookingService.cancelBooking(req.params.id, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  book,
  addSeats,
  getMyBookings,
  cancel,
};
