import express from 'express';
import {
  updateAttendance,
  getAttendanceStats,
  bulkUpdateAttendance
} from '../controllers/attendance.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.put('/:studentId/:courseIndex/:weekIndex', authenticate, authorize('Admin', 'Doctor'), updateAttendance);
router.get('/stats/:studentId/:courseIndex', authenticate, getAttendanceStats);
router.post('/bulk', authenticate, authorize('Admin', 'Doctor'), bulkUpdateAttendance);

export default router;
