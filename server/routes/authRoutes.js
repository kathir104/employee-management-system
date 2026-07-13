import express from 'express';
import { authController } from '../controllers/authController.js';
import { validateLogin } from '../validations/authValidation.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/login', validateLogin, authController.login);

// Secured routes (requires valid JWT token)
router.post('/logout', authMiddleware, authController.logout);
router.get('/profile', authMiddleware, authController.getProfile);

export default router;
