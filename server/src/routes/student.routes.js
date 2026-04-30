import express from 'express';
import {
  getAllStudents,
  getStudentById,
  addCourseToStudent,
  removeCourseFromStudent,
  getStudentCourses,
  getStudentsByCourse
} from '../controllers/student.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, getAllStudents);
router.get('/:id', authenticate, getStudentById);
router.get('/:id/courses', authenticate, getStudentCourses);
router.get('/course/:courseCode', authenticate, getStudentsByCourse);
router.post('/:id/courses', authenticate, authorize('Admin', 'Doctor'), addCourseToStudent);
router.delete('/:id/courses/:courseCode', authenticate, authorize('Admin', 'Doctor'), removeCourseFromStudent);

export default router;
