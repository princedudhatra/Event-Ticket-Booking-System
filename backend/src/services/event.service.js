const { AppError } = require('../utils/ApiError');
const { deleteStoredEventImage } = require('../middlewares/upload.middleware');
const eventRepository = require('../repositories/event.repository');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a MongoDB filter object for listing or searching events.
 */
function buildSearchFilter(query = {}) {
  const filter = {};
  const now = new Date();

  if (query.name) {
    filter.name = { $regex: escapeRegex(query.name), $options: 'i' };
  }

  if (query.venue) {
    filter.venue = { $regex: escapeRegex(query.venue), $options: 'i' };
  }

  if (query.category) {
    filter.category = query.category.toLowerCase();
  }

  if (query.startDate || query.endDate) {
    filter.dateTime = {};
    if (query.startDate) {
      filter.dateTime.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      filter.dateTime.$lte = new Date(query.endDate);
    }
  } else if (query.includePast !== 'true') {
    filter.dateTime = { $gt: now };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.ticketPrice = {};
    if (query.minPrice !== undefined) {
      filter.ticketPrice.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      filter.ticketPrice.$lte = Number(query.maxPrice);
    }
  }

  return filter;
}

async function createEvent(input, userId) {
  const existing = await eventRepository.findEventByCode(input.eventCode);
  if (existing) {
    if (input.imageUrl) deleteStoredEventImage(input.imageUrl);
    throw new AppError('Event code already exists', 409);
  }

  const payload = { ...input };
  delete payload.removeImage;

  try {
    return await eventRepository.createEvent({
      ...payload,
      createdBy: userId,
    });
  } catch (error) {
    if (input.imageUrl) deleteStoredEventImage(input.imageUrl);
    if (typeof error === 'object' && error !== null && error.code === 11000) {
      throw new AppError('Event code already exists', 409);
    }
    throw error;
  }
}

async function listEvents(options = {}) {
  const filter = options.includePast === 'true' ? {} : { dateTime: { $gt: new Date() } };
  return eventRepository.findEvents(filter, { dateTime: 1 });
}

async function searchEvents(query) {
  const filter = buildSearchFilter(query);
  return eventRepository.findEvents(filter, { dateTime: 1 });
}

async function getEventById(id) {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
}

async function updateEvent(id, updates) {
  const existingEvent = await eventRepository.findEventById(id);
  if (!existingEvent) {
    if (updates.imageUrl) deleteStoredEventImage(updates.imageUrl);
    throw new AppError('Event not found', 404);
  }

  if (updates.eventCode) {
    const duplicate = await eventRepository.findEventByCode(updates.eventCode, id);
    if (duplicate) {
      if (updates.imageUrl && updates.imageUrl !== existingEvent.imageUrl) {
        deleteStoredEventImage(updates.imageUrl);
      }
      throw new AppError('Event code already exists', 409);
    }
  }

  const { removeImage, ...cleanUpdates } = updates;
  if (removeImage) {
    cleanUpdates.imageUrl = '';
  }

  try {
    const updated = await eventRepository.updateEventById(id, cleanUpdates);
    const nextImage = cleanUpdates.imageUrl;
    if (
      nextImage !== undefined &&
      existingEvent.imageUrl &&
      existingEvent.imageUrl !== nextImage
    ) {
      deleteStoredEventImage(existingEvent.imageUrl);
    }
    return updated;
  } catch (error) {
    if (cleanUpdates.imageUrl && cleanUpdates.imageUrl !== existingEvent.imageUrl) {
      deleteStoredEventImage(cleanUpdates.imageUrl);
    }
    if (typeof error === 'object' && error !== null && error.code === 11000) {
      throw new AppError('Event code already exists', 409);
    }
    throw error;
  }
}

async function deleteEventImage(id) {
  const existingEvent = await eventRepository.findEventById(id);
  if (!existingEvent) {
    throw new AppError('Event not found', 404);
  }
  const previousImage = existingEvent.imageUrl;
  const updated = await eventRepository.updateEventById(id, { imageUrl: '' });
  if (previousImage) {
    deleteStoredEventImage(previousImage);
  }
  return updated;
}

async function deleteEvent(id) {
  const deleted = await eventRepository.deleteEventById(id);
  if (!deleted) {
    throw new AppError('Event not found', 404);
  }
  if (deleted.imageUrl) {
    deleteStoredEventImage(deleted.imageUrl);
  }
  return deleted;
}

module.exports = {
  buildSearchFilter,
  createEvent,
  listEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEventImage,
  deleteEvent,
};
