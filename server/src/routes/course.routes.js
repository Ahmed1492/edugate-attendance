import express from 'express';
import {
  getAllCourses,
  getCourseByCode,
  createCourse,
  updateCourse,
  deleteCourse
} from '../controllers/course.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, getAllCourses);
router.get('/:code', authenticate, getCourseByCode);
router.post('/', authenticate, authorize('Admin'), createCourse);
router.put('/:code', authenticate, authorize('Admin'), updateCourse);
router.delete('/:code', authenticate, authorize('Admin'), deleteCourse);

export default router;
