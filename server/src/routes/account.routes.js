import express from 'express';
import {
  getAllAdminProfAccounts,
  getAdminProfAccountsByRole,
  createAdminProfAccount,
  updateAdminProfAccount,
  deleteAdminProfAccount,
  getAllStudentAccounts,
  createStudentAccount,
  updateStudentAccount,
  deleteStudentAccount
} from '../controllers/account.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';


const router = express.Router();

// Admin/Professor Account Routes
router.get('/admin-prof', authenticate, authorize('Admin'), getAllAdminProfAccounts);
router.get('/admin-prof/role/:role', authenticate, authorize('Admin'), getAdminProfAccountsByRole);
router.post('/admin-prof', authenticate, authorize('Admin'), createAdminProfAccount);
router.put('/admin-prof/:id', authenticate, authorize('Admin'), updateAdminProfAccount);
router.delete('/admin-prof/:id', authenticate, authorize('Admin'), deleteAdminProfAccount);

// Student Account Routes
router.get('/students', authenticate, authorize('Admin'), getAllStudentAccounts);
router.post('/students', authenticate, authorize('Admin'), createStudentAccount);
router.put('/students/:id', authenticate, authorize('Admin'), updateStudentAccount);
router.delete('/students/:id', authenticate, authorize('Admin'), deleteStudentAccount);

export default router;
