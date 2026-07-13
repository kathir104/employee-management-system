import User from '../models/User.js';
import jwt from 'jsonwebtoken';

export const authController = {
  // 1. User Sign In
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

  // 2. Fetch profile of logged-in user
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

  // 3. Logout action (handled client-side by clearing token, but backend confirms)
  logout: async (req, res, next) => {
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  }
};
export default authController;
