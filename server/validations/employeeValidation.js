import { body, validationResult } from 'express-validator';

// Base rules shared by create and update
const baseRules = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full Name is required')
    .isLength({ min: 2 }).withMessage('Full Name must be at least 2 characters long'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please provide a valid email address'),
  
  body('mobile')
    .trim()
    .notEmpty().withMessage('Mobile number is required')
    .matches(/^\+?[0-9\s\-]{8,15}$/).withMessage('Mobile number must be a valid format of 8 to 15 digits'),
  
  body('department')
    .trim()
    .notEmpty().withMessage('Department is required'),
  
  body('designation')
    .trim()
    .notEmpty().withMessage('Designation is required'),
  
  body('joiningDate')
    .notEmpty().withMessage('Joining Date is required')
    .isISO8601().withMessage('Joining Date must be a valid date format (YYYY-MM-DD)'),
  
  body('status')
    .optional()
    .isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive'),
  
  body('address')
    .optional()
    .trim(),
  
  body('emergencyContact')
    .optional()
    .trim()
];

// Checker middleware
const checkErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => err.msg)
    });
  }
  next();
};

export const validateCreateEmployee = [
  ...baseRules,
  body('password')
    .notEmpty().withMessage('Password is required for creating a user account')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  checkErrors
];

export const validateUpdateEmployee = [
  ...baseRules,
  body('password')
    .optional({ checkFalsy: true })
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  checkErrors
];
