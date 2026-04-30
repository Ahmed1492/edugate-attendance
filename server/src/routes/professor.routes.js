import express from 'express';
import {
  getAllProfessors,
  getProfessorById,
  updateProfessorStatus,
  addCourseToProfessor,
  removeCourseFromProfessor,
  getActiveProfessors,
  getInactiveProfessors
} from '../controllers/professor.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, getAllProfessors);
router.get('/active', authenticate, getActiveProfessors);
router.get('/inactive', authenticate, getInactiveProfessors);
router.get('/:id', authenticate, getProfessorById);
router.put('/:id/status', authenticate, authorize('Admin'), updateProfessorStatus);
router.post('/:id/courses', authenticate, authorize('Admin'), addCourseToProfessor);
router.delete('/:id/courses/:courseCode', authenticate, authorize('Admin'), removeCourseFromProfessor);

export default router;
