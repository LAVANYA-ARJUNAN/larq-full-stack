const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const contactRoutes = require('./routes/contactRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

dotenv.config();

const app = express();

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS configuration (normalizes trailing slashes & supports Vercel preview URLs for configured project)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
    return true;
  }

  for (const allowed of allowedOrigins) {
    if (allowed.includes('*')) {
      const regex = new RegExp(
        '^' + allowed.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'
      );
      if (regex.test(normalized)) return true;
    }

    // Allow Vercel preview URLs for the same Vercel project (e.g. https://<project>-<hash>-<team>.vercel.app)
    const vercelMatch = allowed.match(/^https:\/\/([a-z0-9-]+)\.vercel\.app$/i);
    if (vercelMatch) {
      const slug = vercelMatch[1];
      if (new RegExp(`^https://${slug}(-[a-z0-9-]+)*\\.vercel\\.app$`, 'i').test(normalized)) {
        return true;
      }
    }
  }

  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Root API status endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'AERA E-Commerce API',
    status: 'running',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      settings: '/api/settings',
    },
  });
});

// Health check (works even while DB reconnects)
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    status: 'ok',
    database: dbReady ? 'connected' : 'disconnected',
    service: 'AERA E-Commerce API',
    timestamp: new Date().toISOString(),
  });
});

// Guard DB-backed routes with a clean 503 if MongoDB is still connecting
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        'Database connection unavailable. Please verify your MongoDB Atlas IP whitelist or MONGO_URI.',
    });
  }
  next();
});

// Mount API routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/settings', settingsRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

let retryTimer = null;

const attemptDbConnection = async () => {
  try {
    await connectDB();
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error(
      'Check MongoDB Atlas Network Access (whitelist your IP or 0.0.0.0/0) and server/.env MONGO_URI. Retrying in 10s...'
    );
    retryTimer = setTimeout(attemptDbConnection, 10000);
  }
};

const startServer = async () => {
  const server = app.listen(PORT, () => {
    console.log(`AERA server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Another server instance is already running—stop the existing terminal or update PORT in server/.env.`
      );
      process.exit(1);
    }
    console.error('Server error:', err.message);
    process.exit(1);
  });

  const gracefulShutdown = () => {
    if (retryTimer) clearTimeout(retryTimer);
    server.close(() => {
      mongoose.connection.close(false).finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);

  await attemptDbConnection();
};

if (require.main === module) {
  startServer();
}

module.exports = app;
