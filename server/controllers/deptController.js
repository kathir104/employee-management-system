import Department from '../models/Department.js';
import Employee from '../models/Employee.js';

export const deptController = {
  // 1. Get all departments
  getDepartments: async (req, res, next) => {
    try {
      const departments = await Department.find({}).sort({ departmentName: 1 });
      
      // Enhance departments list with employee count
      const enhancedDepts = await Promise.all(
        departments.map(async (dept) => {
          const empCount = await Employee.countDocuments({ department: dept.departmentName });
          return {
            ...dept.toJSON(),
            employeeCount: empCount
          };
        })
      );

      return res.status(200).json({
        success: true,
        count: enhancedDepts.length,
        data: enhancedDepts
      });
    } catch (error) {
      next(error);
    }
  },

  // 2. Get department details
  getDepartmentById: async (req, res, next) => {
    try {
      const dept = await Department.findById(req.params.id);
      if (!dept) {
        return res.status(404).json({
          success: false,
          message: 'Department not found'
        });
      }
      
      const empCount = await Employee.countDocuments({ department: dept.departmentName });
      
      return res.status(200).json({
        success: true,
        data: {
          ...dept.toJSON(),
          employeeCount: empCount
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // 3. Create a department
  createDepartment: async (req, res, next) => {
    try {
      const { departmentName, departmentHead, description } = req.body;

      // Check unique departmentName
      const duplicate = await Department.findOne({ 
        departmentName: new RegExp(`^${departmentName.trim()}$`, 'i') 
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'Conflict',
          errors: ['A department with this name already exists.']
        });
      }

      const newDept = new Department({
        departmentName: departmentName.trim(),
        departmentHead: departmentHead.trim(),
        description: description ? description.trim() : ''
      });

      const saved = await newDept.save();

      return res.status(201).json({
        success: true,
        message: 'Department created successfully',
        data: saved
      });
    } catch (error) {
      next(error);
    }
  },

  // 4. Update a department
  updateDepartment: async (req, res, next) => {
    try {
      const id = req.params.id;
      const dept = await Department.findById(id);
      if (!dept) {
        return res.status(404).json({
          success: false,
          message: 'Department not found'
        });
      }

      const { departmentName, departmentHead, description } = req.body;
      const oldName = dept.departmentName;

      // Validate uniqueness if changing department name
      if (departmentName && departmentName.trim().toLowerCase() !== oldName.toLowerCase()) {
        const duplicate = await Department.findOne({ 
          departmentName: new RegExp(`^${departmentName.trim()}$`, 'i') 
        });
        if (duplicate && duplicate.id !== id) {
          return res.status(409).json({
            success: false,
            message: 'Conflict',
            errors: ['Another department with this name already exists.']
          });
        }

        // Cascade department name update to all linked Employees!
        const newDeptName = departmentName.trim();
        await Employee.updateMany(
          { department: oldName },
          { department: newDeptName }
        );
        
        dept.departmentName = newDeptName;
      }

      if (departmentHead) dept.departmentHead = departmentHead.trim();
      if (description !== undefined) dept.description = description.trim();

      const updated = await dept.save();

      return res.status(200).json({
        success: true,
        message: 'Department updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  },

  // 5. Delete a department
  deleteDepartment: async (req, res, next) => {
    try {
      const id = req.params.id;
      const dept = await Department.findById(id);
      if (!dept) {
        return res.status(404).json({
          success: false,
          message: 'Department not found'
        });
      }

      // Check if department still has employees. If yes, warn or block!
      const empCount = await Employee.countDocuments({ department: dept.departmentName });
      if (empCount > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete department',
          errors: [`This department still contains ${empCount} employees. Reassign them first.`]
        });
      }

      await Department.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: 'Department deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};
export default deptController;
