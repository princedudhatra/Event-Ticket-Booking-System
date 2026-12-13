const { z } = require('zod');
const { EVENT_CATEGORIES } = require('../constants');

const createEventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(2, 'Event code must be at least 2 characters')
    .transform((val) => val.toUpperCase()),
  name: z.string().trim().min(2, 'Event name must be at least 2 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .default(''),
  imageUrl: z.string().trim().optional(),
  removeImage: z.preprocess((val) => val === true || val === 'true', z.boolean()).optional(),
  venue: z.string().trim().min(2, 'Venue must be at least 2 characters'),
  category: z
    .string()
    .trim()
    .transform((val) => val.toLowerCase())
    .pipe(z.enum(EVENT_CATEGORIES)),
  dateTime: z.coerce.date({
    error: 'Please provide a valid date and time',
  }),
  ticketPrice: z.coerce.number().finite().min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z.coerce.number().int('Seats available must be a whole number').min(0),
});

const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const optionalNumber = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return undefined;
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().finite().min(0).optional());

const optionalDate = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return undefined;
  return val;
}, z.coerce.date().optional());

const searchEventsQuerySchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z
    .string()
    .trim()
    .transform((val) => val.toLowerCase())
    .pipe(z.enum(EVENT_CATEGORIES))
    .optional()
    .or(z.literal('').transform(() => undefined)),
  startDate: optionalDate,
  endDate: optionalDate,
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
  includePast: z.enum(['true', 'false']).optional(),
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  searchEventsQuerySchema,
};
