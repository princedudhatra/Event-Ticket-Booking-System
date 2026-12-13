const dns = require('node:dns');
const mongoose = require('mongoose');
const { getMongoUri } = require('./env');

const DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

function ensureSrvDns() {
  const current = dns.getServers();
  if (current[0] !== DNS_SERVERS[0] || current[1] !== DNS_SERVERS[1]) {
    dns.setServers(DNS_SERVERS);
  }
}

let connectionPromise = null;

async function connectDB() {
  if (mongoose.connection?.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  try {
    const mongoUri = getMongoUri();

    if (mongoUri && mongoUri.startsWith('mongodb+srv://')) {
      ensureSrvDns();
    }

    connectionPromise = mongoose.connect(mongoUri);
    await connectionPromise;

    console.log('MongoDB connected successfully');
    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  } finally {
    connectionPromise = null;
  }
}

async function disconnectDB() {
  await mongoose.connection.close();
  console.log('MongoDB disconnected');
}

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
