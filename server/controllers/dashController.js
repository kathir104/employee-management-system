import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Department from '../models/Department.js';

export const dashController = {
  // 1. Admin Dashboard Analytics
  getAdminDashboard: async (req, res, next) => {
    try {
      // Counts
      const total = await Employee.countDocuments();
      const active = await Employee.countDocuments({ status: 'Active' });
      const inactive = await Employee.countDocuments({ status: 'Inactive' });
      const managers = await User.countDocuments({ role: 'Manager' });
      const deptsCount = await Department.countDocuments();

      // Pie chart status distribution
      const statusDistribution = { active, inactive };

      // Pie chart department distribution
      const deptAggregation = await Employee.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);
      const departmentDistribution = deptAggregation.map(item => ({
        department: item._id,
        count: item.count
      }));

      // Line chart monthly trend
      const trendAggregation = await Employee.aggregate([
        {
          $project: {
            year: { $year: '$joiningDate' },
            month: { $month: '$joiningDate' }
          }
        },
        {
          $group: {
            _id: { year: '$year', month: '$month' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);

      const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlyTrend = trendAggregation.map(item => {
        const monthName = monthsList[item._id.month - 1] || 'Unknown';
        return {
          label: `${monthName} ${item._id.year}`,
          count: item.count
        };
      });

      // Recent Onboarding list
      const recentEmployees = await Employee.find()
        .sort({ createdAt: -1 })
        .limit(5);

      // Mock recent activities panel
      const recentActivities = [
        { message: 'Admin onboarded a new Lead Architect', time: '1 hour ago' },
        { message: 'HR updated company emergency contact rules', time: '5 hours ago' },
        { message: 'IT completed network updates for development grids', time: '1 day ago' }
      ];

      return res.status(200).json({
        success: true,
        data: {
          statistics: { total, active, inactive, managers, departments: deptsCount },
          statusDistribution,
          departmentDistribution,
          monthlyTrend,
          recentEmployees,
          recentActivities
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // 2. Manager Dashboard Analytics (Scoped to their department)
  getManagerDashboard: async (req, res, next) => {
    try {
      const user = req.user;
      
      // Find manager employee record to retrieve their department
      const managerEmp = await Employee.findOne({ email: user.email });
      if (!managerEmp) {
        return res.status(404).json({
          success: false,
          message: 'Manager employee profile not found.'
        });
      }

      const deptName = managerEmp.department;

      // Department scoping stats
      const totalTeam = await Employee.countDocuments({ department: deptName });
      const activeTeam = await Employee.countDocuments({ department: deptName, status: 'Active' });
      const inactiveTeam = await Employee.countDocuments({ department: deptName, status: 'Inactive' });

      // Teammates in the department
      const teamEmployees = await Employee.find({ department: deptName })
        .sort({ fullName: 1 })
        .limit(10);

      // Hiring trend in department
      const trendAggregation = await Employee.aggregate([
        { $match: { department: deptName } },
        {
          $project: {
            year: { $year: '$joiningDate' },
            month: { $month: '$joiningDate' }
          }
        },
        {
          $group: {
            _id: { year: '$year', month: '$month' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);

      const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlyTrend = trendAggregation.map(item => {
        const monthName = monthsList[item._id.month - 1] || 'Unknown';
        return {
          label: `${monthName} ${item._id.year}`,
          count: item.count
        };
      });

      return res.status(200).json({
        success: true,
        data: {
          department: deptName,
          statistics: { totalTeam, activeTeam, inactiveTeam },
          teamEmployees,
          monthlyTrend
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // 3. Employee Dashboard Analytics (Own metrics and department context)
  getEmployeeDashboard: async (req, res, next) => {
    try {
      const user = req.user;

      // Find employee details profile
      const employee = await Employee.findOne({ email: user.email });
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee profile details not found.'
        });
      }

      // Department head and description
      const deptDetails = await Department.findOne({ departmentName: employee.department });
      
      // Teammates list
      const teammates = await Employee.find({ 
        department: employee.department,
        _id: { $ne: employee._id } // exclude self
      }).select('fullName email mobile designation status profileImage');

      return res.status(200).json({
        success: true,
        data: {
          profile: employee,
          department: deptDetails || {
            departmentName: employee.department,
            departmentHead: 'Not assigned',
            description: 'No description available'
          },
          teammatesCount: teammates.length,
          teammates
        }
      });
    } catch (error) {
      next(error);
    }
  }
};
export default dashController;
