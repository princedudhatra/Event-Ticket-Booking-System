const Event = require('../models/event.model');

async function createEvent(payload) {
  return Event.create(payload);
}

async function findEventById(id) {
  return Event.findById(id);
}

async function findEventByCode(eventCode, excludeId = null) {
  const query = { eventCode: eventCode.toUpperCase() };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  return Event.findOne(query);
}

async function findEvents(filter = {}, sort = { dateTime: 1 }) {
  return Event.find(filter).sort(sort);
}

async function updateEventById(id, updates) {
  return Event.findByIdAndUpdate(id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });
}

async function deleteEventById(id) {
  return Event.findByIdAndDelete(id);
}

/**
 * Atomically decrements seatsAvailable only if the event is still upcoming and has enough seats.
 */
async function decrementSeatsAtomically(eventId, tickets, now = new Date()) {
  return Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: now },
      seatsAvailable: { $gte: tickets },
    },
    { $inc: { seatsAvailable: -tickets } },
    { returnDocument: 'after' }
  );
}

/**
 * Atomically increments seatsAvailable by a positive integer count.
 */
async function incrementSeatsAtomically(eventId, seats) {
  return Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { returnDocument: 'after' }
  );
}

module.exports = {
  createEvent,
  findEventById,
  findEventByCode,
  findEvents,
  updateEventById,
  deleteEventById,
  decrementSeatsAtomically,
  incrementSeatsAtomically,
};
