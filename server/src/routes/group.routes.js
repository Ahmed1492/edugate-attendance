import express from 'express';
import {
  getAllGroups,
  getGroupsByCourse,
  createGroup,
  updateGroup,
  deleteGroup
} from '../controllers/group.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, getAllGroups);
router.get('/course/:courseCode', authenticate, getGroupsByCourse);
router.post('/', authenticate, authorize('Admin'), createGroup);
router.put('/:id', authenticate, authorize('Admin'), updateGroup);
router.delete('/:id', authenticate, authorize('Admin'), deleteGroup);

export default router;
