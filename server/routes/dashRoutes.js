import express from 'express';
import { dashController } from '../controllers/dashController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

// Route-Based Dashboard Protections
router.get('/admin', authorizeRoles('Admin'), dashController.getAdminDashboard);
router.get('/manager', authorizeRoles('Manager'), dashController.getManagerDashboard);
router.get('/employee', authorizeRoles('Employee'), dashController.getEmployeeDashboard);

export default router;
