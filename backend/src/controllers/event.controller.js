const eventService = require('../services/event.service');

async function create(req, res, next) {
  try {
    const event = await eventService.createEvent(req.body, req.user.id);
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

async function list(req, res, next) {
  try {
    const events = await eventService.listEvents({
      includePast: req.query.includePast,
    });
    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
}

async function search(req, res, next) {
  try {
    const events = await eventService.searchEvents(req.query);
    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const event = await eventService.getEventById(req.params.id);
    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

async function removeImage(req, res, next) {
  try {
    const event = await eventService.deleteEventImage(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Event image deleted successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  create,
  list,
  search,
  getById,
  update,
  removeImage,
  remove,
};
