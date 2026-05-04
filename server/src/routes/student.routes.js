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

const router = express.Router();

router.get('/', authenticate, getAllStudents);
router.post('/', authenticate, authorize('Admin', 'Doctor'), createStudent);
router.get('/account/:accountId', authenticate, getStudentByAccountId);
router.get('/course/:courseCode', authenticate, getStudentsByCourse);
router.get('/course/:courseCode/group/:group', authenticate, getStudentsByCourseAndGroup);
router.get('/:id', authenticate, getStudentById);
router.get('/:id/courses', authenticate, getStudentCourses);
router.post('/:id/courses', authenticate, authorize('Admin', 'Doctor'), addCourseToStudent);
router.delete('/:id/courses/:courseCode', authenticate, authorize('Admin', 'Doctor'), removeCourseFromStudent);

export default router;
