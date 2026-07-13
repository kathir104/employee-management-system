import Employee from '../models/Employee.js';
import User from '../models/User.js';
import fs from 'fs';
import path from 'path';

export const employeeController = {
  // 1. Get employees list with pagination, search, sorting and filtering
  getEmployees: async (req, res, next) => {
    try {
      const { 
        search, 
        department, 
        status, 
        sortBy = 'createdAt', 
        sortOrder = 'desc',
        page = 1,
        limit = 10,
        manager // filter by manager if needed
      } = req.query;

      // Construct filter query
      const query = {};

      // Search filters (fullName, email, mobile, designation)
      if (search) {
        const searchRegex = new RegExp(search, 'i');
        query.$or = [
          { fullName: searchRegex },
          { email: searchRegex },
          { mobile: searchRegex },
          { designation: searchRegex }
        ];
      }

      // Department filter
      if (department && department !== 'All') {
        query.department = department;
      }

      // Status filter
      if (status && status !== 'All') {
        query.status = status;
      }

      // Pagination options
      const pageNum = parseInt(page, 10) || 1;
      const limitNum = parseInt(limit, 10) || 10;
      const skip = (pageNum - 1) * limitNum;

      // Sorting options
      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Fetch from DB
      const employees = await Employee.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'role'); // Populate role from User model!

      const totalEmployees = await Employee.countDocuments(query);

      return res.status(200).json({
        success: true,
        count: employees.length,
        pagination: {
          total: totalEmployees,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(totalEmployees / limitNum)
        },
        data: employees.map(emp => {
          // Map user role directly to data structure for ease of frontend consumption
          const role = emp.userId ? emp.userId.role : 'Employee';
          const json = emp.toJSON();
          delete json.userId; // clear populated ref object
          return { ...json, role };
        })
      });
    } catch (error) {
      next(error);
    }
  },

  // 2. Get a single employee
  getEmployeeById: async (req, res, next) => {
    try {
      const employee = await Employee.findById(req.params.id).populate('userId', 'role');
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }
      const role = employee.userId ? employee.userId.role : 'Employee';
      const json = employee.toJSON();
      delete json.userId;
      return res.status(200).json({
        success: true,
        data: { ...json, role }
      });
    } catch (error) {
      next(error);
    }
  },

  // 3. Create an employee & User profile sync
  createEmployee: async (req, res, next) => {
    let createdUser = null;
    let profileImagePath = '';
    
    try {
      const { 
        fullName, 
        email, 
        mobile, 
        department, 
        designation, 
        joiningDate, 
        status, 
        password, 
        role = 'Employee', 
        address, 
        emergencyContact 
      } = req.body;

      // 1. Check duplicate email in User & Employee collection
      const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
      const existingEmp = await Employee.findOne({ email: email.trim().toLowerCase() });
      if (existingUser || existingEmp) {
        // Delete uploaded file if it exists to avoid leaking unused files
        if (req.file) {
          fs.unlink(req.file.path, () => {});
        }
        return res.status(409).json({
          success: false,
          message: 'Duplicate email address',
          errors: ['A user or employee with this email address already exists.']
        });
      }

      // 2. Create User account first
      createdUser = new User({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password, // raw password will be auto-hashed on User pre-save hook
        role
      });
      await createdUser.save();

      // 3. Process avatar upload
      if (req.file) {
        profileImagePath = `/uploads/${req.file.filename}`;
      }

      // 4. Create Employee detail record
      const newEmployee = new Employee({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        department: department.trim(),
        designation: designation.trim(),
        joiningDate,
        status: status || 'Active',
        profileImage: profileImagePath,
        address: address ? address.trim() : '',
        emergencyContact: emergencyContact ? emergencyContact.trim() : '',
        userId: createdUser._id
      });

      const savedEmployee = await newEmployee.save();

      return res.status(201).json({
        success: true,
        message: 'Employee onboarded successfully',
        data: {
          ...savedEmployee.toJSON(),
          role: createdUser.role
        }
      });

    } catch (error) {
      // ROLLBACK: If User was created but Employee save failed, remove the User!
      if (createdUser && createdUser._id) {
        await User.findByIdAndDelete(createdUser._id);
      }
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      next(error);
    }
  },

  // 4. Update an employee & User profile sync
  updateEmployee: async (req, res, next) => {
    try {
      const id = req.params.id;
      const employee = await Employee.findById(id).populate('userId');

      if (!employee) {
        if (req.file) fs.unlink(req.file.path, () => {});
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }

      const { 
        fullName, 
        email, 
        mobile, 
        department, 
        designation, 
        joiningDate, 
        status, 
        password, 
        role, 
        address, 
        emergencyContact 
      } = req.body;

      // Validate email uniqueness if changing
      if (email && email.trim().toLowerCase() !== employee.email.toLowerCase()) {
        const duplicateEmp = await Employee.findOne({ email: email.trim().toLowerCase() });
        const duplicateUser = await User.findOne({ email: email.trim().toLowerCase() });
        if ((duplicateEmp && duplicateEmp.id !== id) || (duplicateUser && duplicateUser.id !== employee.userId?.id)) {
          if (req.file) fs.unlink(req.file.path, () => {});
          return res.status(409).json({
            success: false,
            message: 'Duplicate email address',
            errors: ['Another employee with this email address already exists.']
          });
        }
      }

      // Update Employee properties
      if (fullName) employee.fullName = fullName.trim();
      if (email) employee.email = email.trim().toLowerCase();
      if (mobile) employee.mobile = mobile.trim();
      if (department) employee.department = department.trim();
      if (designation) employee.designation = designation.trim();
      if (joiningDate) employee.joiningDate = joiningDate;
      if (status) employee.status = status;
      if (address !== undefined) employee.address = address.trim();
      if (emergencyContact !== undefined) employee.emergencyContact = emergencyContact.trim();

      // Handle avatar updates
      if (req.file) {
        if (employee.profileImage) {
          const oldFilePath = path.join(process.cwd(), employee.profileImage);
          fs.unlink(oldFilePath, (err) => {
            if (err) console.error('Failed to unlink old avatar image:', err.message);
          });
        }
        employee.profileImage = `/uploads/${req.file.filename}`;
      }

      const savedEmployee = await employee.save();

      // Update User profile credentials sync
      if (employee.userId) {
        const user = await User.findById(employee.userId._id);
        if (user) {
          if (fullName) user.name = fullName.trim();
          if (email) user.email = email.trim().toLowerCase();
          if (role) user.role = role;
          if (password) user.password = password; // Hashed dynamically in User schema hook
          await user.save();
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Employee updated successfully',
        data: {
          ...savedEmployee.toJSON(),
          role: role || employee.userId?.role || 'Employee'
        }
      });

    } catch (error) {
      if (req.file) fs.unlink(req.file.path, () => {});
      next(error);
    }
  },

  // 5. Delete an employee & User profile sync
  deleteEmployee: async (req, res, next) => {
    try {
      const id = req.params.id;
      const employee = await Employee.findById(id);

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }

      // Delete uploaded profile image
      if (employee.profileImage) {
        const oldFilePath = path.join(process.cwd(), employee.profileImage);
        fs.unlink(oldFilePath, (err) => {
          if (err) console.error('Failed to unlink deleted employee avatar:', err.message);
        });
      }

      // Delete User account associated
      if (employee.userId) {
        await User.findByIdAndDelete(employee.userId);
      }

      await Employee.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: 'Employee profile and credentials deleted successfully'
      });

    } catch (error) {
      next(error);
    }
  }
};
export default employeeController;
