import express from 'express';
import { authController } from '../controllers/authController.js';
import { validateLogin, validateSignup } from '../validations/authValidation.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/login', validateLogin, authController.login);
router.post('/signup', validateSignup, authController.signup);

// Secured routes (requires valid JWT token)
router.post('/logout', authMiddleware, authController.logout);
router.get('/profile', authMiddleware, authController.getProfile);

export default router;

