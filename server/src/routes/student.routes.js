import express from 'express';
import {
  getAllStudents,
  getStudentById,
  addCourseToStudent,
  removeCourseFromStudent,
  getStudentCourses,
  getStudentsByCourse,
  getStudentsByCourseAndGroup,
  getStudentByAccountId,
  createStudent
} from '../controllers/student.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { canViewRoster, canViewStudent, canViewStudentAccount, canEnrol, canUnenrol } from '../middleware/access.middleware.js';

const router = express.Router();

router.get('/', authenticate, authorize('Admin'), getAllStudents);
router.post('/', authenticate, authorize('Admin'), createStudent);
router.get('/account/:accountId', authenticate, canViewStudentAccount, getStudentByAccountId);
router.get('/course/:courseCode', authenticate, canViewRoster, getStudentsByCourse);
router.get('/course/:courseCode/group/:group', authenticate, canViewRoster, getStudentsByCourseAndGroup);
router.get('/:id', authenticate, canViewStudent(), getStudentById);
router.get('/:id/courses', authenticate, canViewStudent(), getStudentCourses);
router.post('/:id/courses', authenticate, authorize('Admin', 'Doctor'), canEnrol, addCourseToStudent);
router.delete('/:id/courses/:courseCode', authenticate, authorize('Admin', 'Doctor'), canUnenrol, removeCourseFromStudent);

export default router;
