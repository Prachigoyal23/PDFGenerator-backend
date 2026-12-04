const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, getDBStatus, dbReady, dbConfigured } = require('./config/db');
const { requireAuth } = require('./middleware/auth');
const { seedUsers } = require('./services/authService');

// Load environment variables
dotenv.config();

const app = express();
// Behind Render's proxy: use the real client IP (login lockout is per IP)
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Connect to MongoDB (with graceful fallback if not available)
// After the DB connection attempt, make sure the first user exists
connectDB()
  .then(() => {
    if (process.env.NODE_ENV === 'production') {
      if (!getDBStatus()) {
        console.warn('[Config] PRODUCTION without MongoDB: users, templates and history are saved to local files and may be lost on redeploy. Set MONGODB_URI.');
      }
      if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
        console.warn('[Config] PRODUCTION without JWT_SECRET: set a long random JWT_SECRET so sessions survive restarts.');
      }
    }
  })
  .then(seedUsers)
  .catch((e) => console.error('[Auth] Startup user setup failed:', e.message));

// Dynamic CORS configuration from .env
const rawCors = process.env.CORS_ORIGIN || '*';
const allowedOrigins = rawCors === '*' ? '*' : rawCors.split(',').map((o) => o.trim().replace(/\/+$/, ''));

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health & System Info Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'PDFGenerator-Backend',
    timestamp: new Date().toISOString(),
    database: getDBStatus() ? 'connected' : 'in-memory-fallback',
  });
});

// Never answer before the database is ready (cold start on free hosting), and
// never silently fall back to local files in production when a database is configured.
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  await dbReady();
  if (process.env.NODE_ENV === 'production' && dbConfigured() && !getDBStatus()) {
    return res.status(503).json({ success: false, message: 'The database is temporarily unavailable. Please try again in a moment.' });
  }
  return next();
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
// Everything below requires a signed-in user
app.use('/api/templates', requireAuth, require('./routes/templateRoutes'));
app.use('/api/pdf', requireAuth, require('./routes/pdfRoutes'));
app.use('/api/history', requireAuth, require('./routes/historyRoutes'));

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Central Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

// Start Server
const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 PDFGenerator-Backend running on port: ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📄 Templates:    http://localhost:${PORT}/api/templates`);
  console.log(`📊 PDF API:      http://localhost:${PORT}/api/pdf`);
  console.log(`===============================================`);
});

// Graceful termination handling
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Shutting down gracefully.');
  server.close(() => process.exit(0));
});

module.exports = app;

