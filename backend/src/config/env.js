const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const PLACEHOLDER_JWT_SECRETS = new Set([
  'replace_with_a_strong_random_secret',
  'changeme',
  'secret',
  'jwt_secret',
]);

const getMongoUri = () => {
  return process.env.MONGO_URI;
};

const parseCorsOrigins = (rawOrigins) => {
  if (!rawOrigins) return ['http://localhost:5173'];
  const origins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins.length > 0 ? origins : ['http://localhost:5173'];
};

const getVercelOrigins = () => {
  return [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter(Boolean)
    .map((host) =>
      host.startsWith('http://') || host.startsWith('https://') ? host : `https://${host}`
    );
};

const loadEnv = () => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const corsOrigins = [...new Set([...parseCorsOrigins(clientUrl), ...getVercelOrigins()])];
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGO_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    clientUrl,
    corsOrigins,
    serveFrontend: process.env.SERVE_FRONTEND === 'true',
  };
};

/**
 * Validates required runtime environment variables before starting the HTTP server.
 */
const validateEnv = () => {
  const env = loadEnv();

  if (!env.mongoUri) {
    throw new Error('MONGO_URI environment variable is required');
  }

  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is required');
  }

  if (env.nodeEnv === 'production') {
    if (PLACEHOLDER_JWT_SECRETS.has(env.jwtSecret) || env.jwtSecret.length < 16) {
      throw new Error(
        'JWT_SECRET must be a strong secret (at least 16 characters) in production'
      );
    }
  }

  return env;
};

module.exports = {
  getMongoUri,
  loadEnv,
  validateEnv,
  parseCorsOrigins,
};
