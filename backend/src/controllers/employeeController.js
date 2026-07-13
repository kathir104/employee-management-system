import { employeeModel } from '../models/employeeModel.js';

// Helper for validating inputs
const validateEmployeeInput = (data) => {
  const errors = [];
  const { fullName, email, mobile, department, designation, joiningDate, status } = data;

  if (!fullName || fullName.trim().length < 2) {
    errors.push('Full Name is required and must be at least 2 characters long.');
  }

  // Basic email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('A valid Email Address is required.');
  }

  // Mobile regex: allows digits, spaces, hyphens, and starting '+' (between 8 and 15 digits)
  const mobileRegex = /^\+?[0-9\s\-]{8,15}$/;
  if (!mobile || !mobileRegex.test(mobile)) {
    errors.push('A valid Mobile Number is required (8-15 digits, digits only or format +12-345-6789).');
  }

  if (!department || department.trim() === '') {
    errors.push('Department is required.');
  }

  if (!designation || designation.trim() === '') {
    errors.push('Designation is required.');
  }

  // Simple date validation
  if (!joiningDate || isNaN(Date.parse(joiningDate))) {
    errors.push('A valid Joining Date is required.');
  }

  if (status && status !== 'Active' && status !== 'Inactive') {
    errors.push("Status must be either 'Active' or 'Inactive'.");
  }

  return errors;
};

export const employeeController = {
  // Get list of employees with search and filters
  getEmployees: async (req, res) => {
    try {
      const { search, department, status } = req.query;
      const employees = await employeeModel.getAll({ search, department, status });
      return res.status(200).json({
        success: true,
        count: employees.length,
        data: employees
      });
    } catch (error) {
      console.error('Error fetching employees:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching employees.'
      });
    }
  },

  // Get employee statistics
  getStats: async (req, res) => {
    try {
      const stats = await employeeModel.getStats();
      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching employee statistics:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching employee statistics.'
      });
    }
  },

  // Get a single employee
  getEmployeeById: async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
      }

      const employee = await employeeModel.getById(id);
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: `Employee with ID ${id} not found.`
        });
      }

      return res.status(200).json({
        success: true,
        data: employee
      });
    } catch (error) {
      console.error('Error fetching employee by ID:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching employee.'
      });
    }
  },

  // Create an employee
  createEmployee: async (req, res) => {
    try {
      const validationErrors = validateEmployeeInput(req.body);
      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validationErrors
        });
      }

      const { fullName, email, mobile, department, designation, joiningDate, status } = req.body;

      // Check unique email
      const existingEmployee = await employeeModel.getByEmail(email);
      if (existingEmployee) {
        return res.status(409).json({
          success: false,
          message: 'An employee with this email address already exists.'
        });
      }

      const newEmployee = await employeeModel.create({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        department: department.trim(),
        designation: designation.trim(),
        joiningDate,
        status: status || 'Active'
      });

      return res.status(201).json({
        success: true,
        message: 'Employee created successfully.',
        data: newEmployee
      });
    } catch (error) {
      console.error('Error creating employee:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while creating employee.'
      });
    }
  },

  // Update an employee
  updateEmployee: async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
      }

      const validationErrors = validateEmployeeInput(req.body);
      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validationErrors
        });
      }

      // Check if employee exists
      const currentEmployee = await employeeModel.getById(id);
      if (!currentEmployee) {
        return res.status(404).json({
          success: false,
          message: `Employee with ID ${id} not found.`
        });
      }

      const { fullName, email, mobile, department, designation, joiningDate, status } = req.body;

      // Check unique email (if changed)
      if (email.trim().toLowerCase() !== currentEmployee.email.toLowerCase()) {
        const emailOwner = await employeeModel.getByEmail(email.trim().toLowerCase());
        if (emailOwner && emailOwner.id !== id) {
          return res.status(409).json({
            success: false,
            message: 'Another employee with this email address already exists.'
          });
        }
      }

      const updated = await employeeModel.update(id, {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        department: department.trim(),
        designation: designation.trim(),
        joiningDate,
        status
      });

      return res.status(200).json({
        success: true,
        message: 'Employee updated successfully.',
        data: updated
      });
    } catch (error) {
      console.error('Error updating employee:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while updating employee.'
      });
    }
  },

  // Delete an employee
  deleteEmployee: async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
      }

      const success = await employeeModel.delete(id);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: `Employee with ID ${id} not found.`
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Employee deleted successfully.'
      });
    } catch (error) {
      console.error('Error deleting employee:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while deleting employee.'
      });
    }
  }
};
