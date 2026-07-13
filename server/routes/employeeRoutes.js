import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { employeeController } from '../controllers/employeeController.js';
import { validateCreateEmployee, validateUpdateEmployee } from '../validations/employeeValidation.js';
import authMiddleware from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';

const router = express.Router();

const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// Multer Filter (accept only image files)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only images (JPEG, JPG, PNG, GIF, WEBP) are allowed.'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max file size
  fileFilter
});

// All employee routes require active session
router.use(authMiddleware);

// Get employees and view profiles (Accessible by Admin and Manager)
router.get('/', authorizeRoles('Admin', 'Manager'), employeeController.getEmployees);
router.get('/:id', authorizeRoles('Admin', 'Manager'), employeeController.getEmployeeById);

// Create employee (Accessible by Admin and Manager)
router.post(
  '/', 
  authorizeRoles('Admin', 'Manager'),
  upload.single('avatar'), 
  validateCreateEmployee, 
  employeeController.createEmployee
);

// Edit profile (Accessible by Admin and Manager)
router.put(
  '/:id', 
  authorizeRoles('Admin', 'Manager'),
  upload.single('avatar'), 
  validateUpdateEmployee, 
  employeeController.updateEmployee
);

// Delete profile (Strictly restricted to Admin role)
router.delete('/:id', authorizeRoles('Admin'), employeeController.deleteEmployee);

export default router;
