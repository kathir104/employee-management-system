import db from '../config/db.js';

export const employeeModel = {
  // Get all employees with optional search and filters
  getAll: (filters = {}) => {
    return new Promise((resolve, reject) => {
      let sql = 'SELECT * FROM employees WHERE 1=1';
      const params = [];

      if (filters.search) {
        sql += ' AND fullName LIKE ?';
        params.push(`%${filters.search}%`);
      }

      if (filters.department && filters.department !== 'All') {
        sql += ' AND department = ?';
        params.push(filters.department);
      }

      if (filters.status && filters.status !== 'All') {
        sql += ' AND status = ?';
        params.push(filters.status);
      }

      sql += ' ORDER BY id DESC';

      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  // Get a single employee by ID
  getById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM employees WHERE id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // Get employee by Email (for uniqueness check)
  getByEmail: (email) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM employees WHERE email = ?';
      db.get(sql, [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // Create a new employee
  create: (employeeData) => {
    return new Promise((resolve, reject) => {
      const { fullName, email, mobile, department, designation, joiningDate, status } = employeeData;
      const sql = `
        INSERT INTO employees (fullName, email, mobile, department, designation, joiningDate, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        fullName,
        email,
        mobile,
        department,
        designation,
        joiningDate,
        status || 'Active'
      ];

      db.run(sql, params, function (err) {
        if (err) reject(err);
        else {
          resolve({ id: this.lastID, ...employeeData, status: status || 'Active' });
        }
      });
    });
  },

  // Update an existing employee
  update: (id, employeeData) => {
    return new Promise((resolve, reject) => {
      const { fullName, email, mobile, department, designation, joiningDate, status } = employeeData;
      const sql = `
        UPDATE employees 
        SET fullName = ?, email = ?, mobile = ?, department = ?, designation = ?, joiningDate = ?, status = ?, updatedAt = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      const params = [
        fullName,
        email,
        mobile,
        department,
        designation,
        joiningDate,
        status,
        id
      ];

      db.run(sql, params, function (err) {
        if (err) reject(err);
        else if (this.changes === 0) resolve(null);
        else {
          resolve({ id, ...employeeData });
        }
      });
    });
  },

  // Delete an employee
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM employees WHERE id = ?';
      db.run(sql, [id], function (err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  },

  // Get employee statistics (Total, Active, Inactive)
  getStats: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
          SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) as inactive
        FROM employees
      `;
      db.get(sql, [], (err, row) => {
        if (err) reject(err);
        else {
          resolve({
            total: row.total || 0,
            active: row.active || 0,
            inactive: row.inactive || 0
          });
        }
      });
    });
  }
};
