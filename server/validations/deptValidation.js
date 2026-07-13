import { body, validationResult } from 'express-validator';

export const validateDepartment = [
  body('departmentName')
    .trim()
    .notEmpty().withMessage('Department Name is required'),
  
  body('departmentHead')
    .trim()
    .notEmpty().withMessage('Department Head is required'),
  
  body('description')
    .optional()
    .trim(),

  // Validation checker middleware
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((err) => err.msg)
      });
    }
    next();
  }
];
