jest.mock('mongoose', () => ({
  connect: jest.fn(),
  connection: {
    close: jest.fn(),
  },
}));

const mongoose = require('mongoose');
const connectDB = require('../../src/config/db');

describe('Database Configuration', () => {
  const originalMongoUri = process.env.MONGO_URI;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.MONGO_URI = 'mongodb://localhost:27017/event_ticket_booking';
  });

  afterAll(() => {
    if (originalMongoUri === undefined) {
      delete process.env.MONGO_URI;
    } else {
      process.env.MONGO_URI = originalMongoUri;
    }
  });

  describe('connectDB', () => {
    it('should connect to MongoDB successfully', async () => {
      mongoose.connect.mockResolvedValueOnce();

      await connectDB();

      expect(mongoose.connect).toHaveBeenCalledWith(process.env.MONGO_URI);
    });

    it('should throw error when MongoDB connection fails', async () => {
      mongoose.connect.mockRejectedValueOnce(new Error('Connection failed'));

      await expect(connectDB()).rejects.toThrow('Connection failed');
    });
  });

  describe('disconnectDB', () => {
    it('should disconnect MongoDB successfully', async () => {
      mongoose.connection.close.mockResolvedValueOnce();

      await connectDB.disconnectDB();

      expect(mongoose.connection.close).toHaveBeenCalledTimes(1);
    });
  });
});
