import { body, validationResult } from 'express-validator';

export const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please enter a valid email address'),
  
  body('password')
    .notEmpty().withMessage('Password is required'),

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
