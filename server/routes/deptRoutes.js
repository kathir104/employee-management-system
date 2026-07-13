import express from 'express';
import { deptController } from '../controllers/deptController.js';
import { validateDepartment } from '../validations/deptValidation.js';
import authMiddleware from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';

const router = express.Router();

// All department operations require authentication
router.use(authMiddleware);

// Get list of departments (Accessible by Admin and Manager for forms)
router.get('/', authorizeRoles('Admin', 'Manager'), deptController.getDepartments);
router.get('/:id', authorizeRoles('Admin', 'Manager'), deptController.getDepartmentById);

// Create, Update, Delete departments are strictly restricted to Admin role
router.post('/', authorizeRoles('Admin'), validateDepartment, deptController.createDepartment);
router.put('/:id', authorizeRoles('Admin'), validateDepartment, deptController.updateDepartment);
router.delete('/:id', authorizeRoles('Admin'), deptController.deleteDepartment);

export default router;
