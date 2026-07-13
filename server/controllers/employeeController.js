import Employee from '../models/Employee.js';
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
        limit = 10
      } = req.query;

      // Construct filter query
      const query = {};

      // Search filters (fullName, email, mobile)
      if (search) {
        const searchRegex = new RegExp(search, 'i');
        query.$or = [
          { fullName: searchRegex },
          { email: searchRegex },
          { mobile: searchRegex }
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
        .limit(limitNum);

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
        data: employees
      });
    } catch (error) {
      next(error);
    }
  },

  // 2. Get a single employee
  getEmployeeById: async (req, res, next) => {
    try {
      const employee = await Employee.findById(req.params.id);
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }
      return res.status(200).json({
        success: true,
        data: employee
      });
    } catch (error) {
      next(error);
    }
  },

  // 3. Create an employee
  createEmployee: async (req, res, next) => {
    try {
      const { fullName, email, mobile, department, designation, joiningDate, status } = req.body;

      // Verify unique email first (avoids duplicate Mongo indexing error)
      const existingEmployee = await Employee.findOne({ email: email.trim().toLowerCase() });
      if (existingEmployee) {
        return res.status(409).json({
          success: false,
          message: 'Duplicate email address',
          errors: ['An employee with this email address already exists.']
        });
      }

      let avatarPath = '';
      if (req.file) {
        avatarPath = `/uploads/${req.file.filename}`;
      }

      const newEmployee = new Employee({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        department: department.trim(),
        designation: designation.trim(),
        joiningDate,
        status: status || 'Active',
        avatar: avatarPath
      });

      const saved = await newEmployee.save();

      return res.status(201).json({
        success: true,
        message: 'Employee added successfully',
        data: saved
      });
    } catch (error) {
      next(error);
    }
  },

  // 4. Update an employee
  updateEmployee: async (req, res, next) => {
    try {
      const id = req.params.id;
      const employee = await Employee.findById(id);

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }

      const { fullName, email, mobile, department, designation, joiningDate, status } = req.body;

      // Validate email uniqueness if changing email
      if (email && email.trim().toLowerCase() !== employee.email.toLowerCase()) {
        const duplicate = await Employee.findOne({ email: email.trim().toLowerCase() });
        if (duplicate && duplicate.id !== id) {
          return res.status(409).json({
            success: false,
            message: 'Duplicate email address',
            errors: ['Another employee with this email address already exists.']
          });
        }
      }

      // Update fields
      if (fullName) employee.fullName = fullName.trim();
      if (email) employee.email = email.trim().toLowerCase();
      if (mobile) employee.mobile = mobile.trim();
      if (department) employee.department = department.trim();
      if (designation) employee.designation = designation.trim();
      if (joiningDate) employee.joiningDate = joiningDate;
      if (status) employee.status = status;

      // Handle new avatar upload
      if (req.file) {
        // Delete old avatar if it exists
        if (employee.avatar) {
          const oldFilePath = path.join(process.cwd(), employee.avatar);
          fs.unlink(oldFilePath, (err) => {
            if (err) console.error('Failed to remove old avatar image file:', err.message);
          });
        }
        employee.avatar = `/uploads/${req.file.filename}`;
      }

      const updated = await employee.save();

      return res.status(200).json({
        success: true,
        message: 'Employee updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  },

  // 5. Delete an employee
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

      // Delete avatar file from storage
      if (employee.avatar) {
        const oldFilePath = path.join(process.cwd(), employee.avatar);
        fs.unlink(oldFilePath, (err) => {
          if (err) console.error('Failed to delete avatar image file:', err.message);
        });
      }

      await Employee.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: 'Employee deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};
