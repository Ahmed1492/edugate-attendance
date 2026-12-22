import express from 'express';
import {
  updateAttendance,
  getAttendanceStats,
  bulkUpdateAttendance
} from '../controllers/attendance.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { canMarkAttendance, canMarkBulk, canViewStats } from '../middleware/access.middleware.js';

const router = express.Router();

router.put('/:studentId/:courseIndex/:weekIndex', authenticate, authorize('Admin', 'Doctor'), canMarkAttendance, updateAttendance);
router.get('/stats/:studentId/:courseIndex', authenticate, canViewStats, getAttendanceStats);
router.post('/bulk', authenticate, authorize('Admin', 'Doctor'), canMarkBulk, bulkUpdateAttendance);

export default router;
