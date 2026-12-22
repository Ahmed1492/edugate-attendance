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
import { staffOnly, ownProfessor, ownProfessorAccount } from '../middleware/access.middleware.js';

const router = express.Router();

router.get('/', authenticate, staffOnly, getAllProfessors);
router.get('/active', authenticate, authorize('Admin'), getActiveProfessors);
router.get('/inactive', authenticate, authorize('Admin'), getInactiveProfessors);
router.get('/account/:accountId', authenticate, ownProfessorAccount, getProfessorByAccountId);
router.get('/:id', authenticate, ownProfessor(), getProfessorById);
router.put('/:id/status', authenticate, authorize('Admin'), updateProfessorStatus);
router.post('/:id/courses', authenticate, authorize('Admin', 'Doctor'), ownProfessor(), addCourseToProfessor);
router.delete('/:id/courses/:courseCode', authenticate, authorize('Admin', 'Doctor'), ownProfessor(), removeCourseFromProfessor);

export default router;
