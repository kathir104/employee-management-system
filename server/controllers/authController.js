import User from '../models/User.js';
import Employee from '../models/Employee.js';
import jwt from 'jsonwebtoken';

export const authController = {
  // 1. User Sign Up (Self-Registration)
  signup: async (req, res, next) => {
    let createdUser = null;
    try {
      const { fullName, email, password, mobile } = req.body;

      // Check duplicates
      const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
      const existingEmp = await Employee.findOne({ email: email.trim().toLowerCase() });
      if (existingUser || existingEmp) {
        return res.status(409).json({
          success: false,
          message: 'Duplicate email address',
          errors: ['A user or employee with this email address already exists.']
        });
      }

      // Create User credentials
      createdUser = new User({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password, // auto-hashed on User pre-save hook
        role: 'Employee' // Default self-signup role is always Employee
      });
      await createdUser.save();

      // Create corresponding Employee details profile
      const newEmployee = new Employee({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        department: 'IT', // Fallback default department
        designation: 'Associate', // Fallback default title
        joiningDate: new Date(),
        status: 'Active',
        profileImage: '',
        address: '',
        emergencyContact: '',
        userId: createdUser._id
      });
      await newEmployee.save();

      // Sign JWT access token
      const secret = process.env.JWT_SECRET || 'empsphere_jwt_secret_key_123';
      const token = jwt.sign(
        { id: createdUser.id, role: createdUser.role },
        secret,
        { expiresIn: '24h' }
      );

      return res.status(201).json({
        success: true,
        message: 'Signed up successfully',
        token,
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role
        }
      });
    } catch (error) {
      // Rollback User if Employee creation failed
      if (createdUser && createdUser._id) {
        await User.findByIdAndDelete(createdUser._id);
      }
      next(error);
    }
  },

  // 2. User Sign In
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ email: email.trim().toLowerCase() });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
          errors: ['Invalid email address or password.']
        });
      }

      // Check password matching
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
          errors: ['Invalid email address or password.']
        });
      }

      // Generate JWT Access Token (expires in 24 hours)
      const secret = process.env.JWT_SECRET || 'empsphere_jwt_secret_key_123';
      const token = jwt.sign(
        { id: user.id, role: user.role },
        secret,
        { expiresIn: '24h' }
      );

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // 3. Fetch profile of logged-in user
  getProfile: async (req, res, next) => {
    try {
      const user = req.user; // populated by authMiddleware
      return res.status(200).json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // 4. Logout action (handled client-side by clearing token, but backend confirms)
  logout: async (req, res, next) => {
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  }
};
export default authController;
