import Employee from '../models/Employee.js';

export const dashboardController = {
  getDashboardStats: async (req, res, next) => {
    try {
      // 1. Total/Active/Inactive Counts
      const total = await Employee.countDocuments();
      const active = await Employee.countDocuments({ status: 'Active' });
      const inactive = await Employee.countDocuments({ status: 'Inactive' });

      // 2. Department counts (for Pie chart)
      const deptAggregation = await Employee.aggregate([
        {
          $group: {
            _id: '$department',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]);
      const departmentDistribution = deptAggregation.map(item => ({
        department: item._id,
        count: item.count
      }));

      // Find unique departments count
      const uniqueDepartmentsCount = departmentDistribution.length;

      // 3. Monthly Joining Trend (for Line chart)
      // Grouping by Year and Month from the joiningDate field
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
        {
          $sort: { '_id.year': 1, '_id.month': 1 }
        }
      ]);

      const monthsList = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];

      const monthlyTrend = trendAggregation.map(item => {
        const monthName = monthsList[item._id.month - 1] || 'Unknown';
        return {
          label: `${monthName} ${item._id.year}`,
          count: item.count
        };
      });

      // 4. Recent Employees (fetch top 5 newest created)
      const recentEmployees = await Employee.find()
        .sort({ createdAt: -1 })
        .limit(5);

      return res.status(200).json({
        success: true,
        data: {
          statistics: {
            total,
            active,
            inactive,
            departments: uniqueDepartmentsCount
          },
          departmentDistribution,
          monthlyTrend,
          recentEmployees
        }
      });
    } catch (error) {
      next(error);
    }
  }
};
