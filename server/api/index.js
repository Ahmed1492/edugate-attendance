import '../loadEnv.js';
import express from 'express';
import cors from 'cors';
import connectDB from '../db/connection.js';
import authRoutes from '../src/routes/auth.routes.js';
import accountRoutes from '../src/routes/account.routes.js';
import professorRoutes from '../src/routes/professor.routes.js';
import courseRoutes from '../src/routes/course.routes.js';
import studentRoutes from '../src/routes/student.routes.js';
import groupRoutes from '../src/routes/group.routes.js';
import attendanceRoutes from '../src/routes/attendance.routes.js';

const app = express();

// Connect to MongoDB (cached for serverless)
connectDB();

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://edugate-attendance.vercel.app',
  process.env.CLIENT_URL,
].filter(Boolean);

// CORS — allow all Vercel deployments + localhost
app.use(cors({
  origin: (origin, callback) => {
    // Allow no-origin requests (Postman, server-to-server, etc.)
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Explicitly handle OPTIONS preflight for all routes
app.options('*', cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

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
