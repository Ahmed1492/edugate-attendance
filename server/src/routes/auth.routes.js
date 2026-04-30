import express from 'express';
import { login, verifyToken, changePassword } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/login', login);
router.get('/verify', authenticate, verifyToken);
router.post('/change-password', authenticate, changePassword);

export default router;
