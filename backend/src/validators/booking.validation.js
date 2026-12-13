const { z } = require('zod');

const bookTicketsSchema = z.object({
  tickets: z
    .number({
      error: 'Tickets must be a whole number of at least 1',
    })
    .int('Tickets must be a whole number')
    .min(1, 'Tickets must be at least 1'),
});

const addSeatsSchema = z.object({
  seats: z
    .number({
      error: 'Seats must be a whole number of at least 1',
    })
    .int('Seats must be a whole number')
    .min(1, 'Seats must be at least 1'),
});

module.exports = {
  bookTicketsSchema,
  addSeatsSchema,
};
