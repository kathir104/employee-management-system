import express from 'express';
import { employeeController } from '../controllers/employeeController.js';

const router = express.Router();

// Get stats (placed before GET /:id to prevent routing collision)
router.get('/stats', employeeController.getStats);

// Get list of employees with filters
router.get('/', employeeController.getEmployees);

// Get single employee
router.get('/:id', employeeController.getEmployeeById);

// Create employee
router.post('/', employeeController.createEmployee);

// Update employee
router.put('/:id', employeeController.updateEmployee);

// Delete employee
router.delete('/:id', employeeController.deleteEmployee);

export default router;
