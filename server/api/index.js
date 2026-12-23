import '../loadEnv.js';
import express from 'express';

import connectDB from '../db/connection.js';
import authRoutes from '../src/routes/auth.routes.js';
import accountRoutes from '../src/routes/account.routes.js';
import professorRoutes from '../src/routes/professor.routes.js';
import courseRoutes from '../src/routes/course.routes.js';
import studentRoutes from '../src/routes/student.routes.js';
import groupRoutes from '../src/routes/group.routes.js';
import attendanceRoutes from '../src/routes/attendance.routes.js';

const app = express();

// On Vercel every request is rewritten to /api/index.js, so Express would only
// see that path. vercel.json passes the original path as ?__path=…; restore it
// here, before any route matching. Locally there is no __path and nothing changes.
app.use((req, res, next) => {
  const u = new URL(req.url, 'http://local');
  if (u.searchParams.has('__path')) {
    const original = u.searchParams.get('__path').replace(/^\/+/, '');
    u.searchParams.delete('__path');
    req.url = '/' + original + u.search;
    if (req.query) delete req.query.__path;
  }
  next();
});

// Ensure DB is connected before processing requests (important for serverless)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection error in middleware:', error);
    res.status(500).json({ success: false, message: 'Database connection error' });
  }
});

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3002',
  'http://localhost:3001',
  'https://edugate-attendance.vercel.app',
  process.env.CLIENT_URL,
].filter(Boolean);

// robust CORS middleware
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin) || (origin && origin.endsWith('.vercel.app'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://edugate-attendance.vercel.app');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/professors', professorRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/attendance', attendanceRoutes);

// Root
app.get('/', (req, res) => {
  res.json({ message: 'EduGate API', status: 'OK', version: '1.0.0' });
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    await connectDB();

    res.json({
      status: 'OK',
      message: 'EduGate API is running',
      timestamp: new Date().toISOString(),
      env: {
        node_env: process.env.NODE_ENV,
        has_mongo: !!process.env.MONGODB_URI,
        has_jwt: !!process.env.JWT_SECRET,
        has_client_url: !!process.env.CLIENT_URL,
        mongo_uri_preview: process.env.MONGODB_URI ? process.env.MONGODB_URI.substring(0, 20) + '...' : 'NOT_SET'
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Health check failed',
      error: error.message,
      env: {
        node_env: process.env.NODE_ENV,
        has_mongo: !!process.env.MONGODB_URI,
        has_jwt: !!process.env.JWT_SECRET,
        has_client_url: !!process.env.CLIENT_URL,
      }
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Export for Vercel (no app.listen needed)
export default app;
