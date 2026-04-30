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

// CORS
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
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
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'EduGate API is running' });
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
