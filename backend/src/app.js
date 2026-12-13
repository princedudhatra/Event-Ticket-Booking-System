const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { loadEnv, validateEnv } = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');
const bookingRoutes = require('./routes/booking.routes');
const { errorHandler } = require('./middlewares/error.middleware');
const { EVENT_IMAGES_DIR } = require('./middlewares/upload.middleware');

const app = express();
const { corsOrigins, nodeEnv, serveFrontend } = loadEnv();
const isProd = nodeEnv === 'production';

if (isProd) {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: isProd
      ? {
          directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            fontSrc: ["'self'", 'data:'],
            connectSrc: ["'self'", ...corsOrigins],
          },
        }
      : false,
  })
);

const allowedOrigins = new Set(corsOrigins);

app.use((req, res, next) => {
  const requestHost = req.get('x-forwarded-host') || req.get('host');
  const sameOrigin = requestHost ? `${req.protocol}://${requestHost}` : null;

  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.has('*') ||
        allowedOrigins.has(origin) ||
        (sameOrigin && origin === sameOrigin)
      ) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })(req, res, next);
});

if (nodeEnv !== 'test') {
  app.use(morgan(isProd ? 'combined' : 'dev'));
}

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

if (isProd) {
  const authWindowMs = 15 * 60 * 1000;
  const maxAuthRequests = 100;
  const authHits = new Map();

  app.use('/api/auth', (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const entry = authHits.get(key);

    if (!entry || now > entry.resetAt) {
      authHits.set(key, { count: 1, resetAt: now + authWindowMs });
      if (authHits.size > 5000) {
        for (const [k, v] of authHits) {
          if (now > v.resetAt) authHits.delete(k);
        }
      }
      next();
      return;
    }

    entry.count += 1;
    if (entry.count > maxAuthRequests) {
      res.status(429).json({
        success: false,
        message: 'Too many authentication requests, please try again later',
      });
      return;
    }
    next();
  });
}

app.use(
  '/event-title-images',
  express.static(EVENT_IMAGES_DIR, {
    maxAge: isProd ? '7d' : 0,
  })
);

app.get('/api/health', (_req, res) => {
  const dbReady = mongoose.connection?.readyState === 1;
  res.status(200).json({
    status: 'ok',
    message: 'Event Ticket Booking API is running',
    environment: nodeEnv,
    database: dbReady ? 'connected' : 'disconnected',
    uptime: Math.floor(process.uptime()),
  });
});

async function ensureDatabase(_req, _res, next) {
  if (nodeEnv === 'test') {
    next();
    return;
  }

  try {
    validateEnv();
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
}

app.get('/api/ready', async (_req, res) => {
  if (nodeEnv !== 'test' && mongoose.connection?.readyState !== 1) {
    try {
      validateEnv();
      await connectDB();
    } catch {
      // Handled below via readyState check
    }
  }

  const dbReady = mongoose.connection?.readyState === 1;
  if (!dbReady) {
    res.status(503).json({
      status: 'unavailable',
      database: 'disconnected',
    });
    return;
  }
  res.status(200).json({
    status: 'ready',
    database: 'connected',
  });
});

app.use('/api/auth', ensureDatabase, authRoutes);
app.use('/api/events', ensureDatabase, eventRoutes);
app.use('/api/bookings', ensureDatabase, bookingRoutes);

const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');
const frontendIndexFile = path.join(frontendDistDir, 'index.html');

if ((isProd || serveFrontend) && fs.existsSync(frontendIndexFile)) {
  app.use(
    express.static(frontendDistDir, {
      index: false,
      maxAge: '1y',
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.get(/^(?!\/api(?:\/|$)|\/event-title-images(?:\/|$)).*/, (_req, res) => {
    res.sendFile(frontendIndexFile);
  });
}

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global error handler
app.use(errorHandler);

module.exports = app;
module.exports.app = app;
