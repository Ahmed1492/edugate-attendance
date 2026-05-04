import express from 'express';
import {
  getAllProfessors,
  getProfessorById,
  getProfessorByAccountId,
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
router.get('/account/:accountId', authenticate, getProfessorByAccountId);
router.get('/:id', authenticate, getProfessorById);
router.put('/:id/status', authenticate, authorize('Admin'), updateProfessorStatus);
router.post('/:id/courses', authenticate, authorize('Admin', 'Doctor'), addCourseToProfessor);
router.delete('/:id/courses/:courseCode', authenticate, authorize('Admin', 'Doctor'), removeCourseFromProfessor);

export default router;
