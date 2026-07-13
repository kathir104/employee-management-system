import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { employeeController } from '../controllers/employeeController.js';
import { dashboardController } from '../controllers/dashboardController.js';
import { validateEmployee } from '../validations/employeeValidation.js';

const router = express.Router();

// Ensure upload folder exists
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

// Dashboard Statistics Route
router.get('/dashboard', dashboardController.getDashboardStats);

// Employee CRUD Routes
router.get('/', employeeController.getEmployees);
router.get('/:id', employeeController.getEmployeeById);

// Create and Update routes must run upload middleware before validation checks
router.post(
  '/', 
  upload.single('avatar'), 
  validateEmployee, 
  employeeController.createEmployee
);

router.put(
  '/:id', 
  upload.single('avatar'), 
  validateEmployee, 
  employeeController.updateEmployee
);

router.delete('/:id', employeeController.deleteEmployee);

export default router;
