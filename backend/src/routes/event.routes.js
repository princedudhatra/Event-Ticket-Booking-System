const { Router } = require('express');
const { ROLES } = require('../constants');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { uploadEventImage, attachEventImage } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  createEventSchema,
  updateEventSchema,
  searchEventsQuerySchema,
} = require('../validators/event.validation');
const { bookTicketsSchema, addSeatsSchema } = require('../validators/booking.validation');
const eventController = require('../controllers/event.controller');
const bookingController = require('../controllers/booking.controller');

const router = Router();

router.use(authenticate);

router.get('/', eventController.list);
router.get('/search', validate(searchEventsQuerySchema, 'query'), eventController.search);
router.get('/:id', eventController.getById);

router.post(
  '/',
  authorize(ROLES.ADMIN),
  uploadEventImage,
  attachEventImage,
  validate(createEventSchema),
  eventController.create
);
router.put(
  '/:id',
  authorize(ROLES.ADMIN),
  uploadEventImage,
  attachEventImage,
  validate(updateEventSchema),
  eventController.update
);
router.delete('/:id/image', authorize(ROLES.ADMIN), eventController.removeImage);
router.delete('/:id', authorize(ROLES.ADMIN), eventController.remove);

router.post('/:id/book', validate(bookTicketsSchema), bookingController.book);
router.post(
  '/:id/add-seats',
  authorize(ROLES.ADMIN),
  validate(addSeatsSchema),
  bookingController.addSeats
);

module.exports = router;
