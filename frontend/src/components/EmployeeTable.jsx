import React from 'react';

const EmployeeTable = ({ employees, onEdit, onDelete }) => {
  // Helper to format date YYYY-MM-DD to Month DD, YYYY
  const formatDate = (dateStr) => {
    try {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('en-US', options);
    } catch (e) {
      return dateStr;
    }
  };

  if (employees.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">👥</div>
        <h3>No Employees Found</h3>
        <p>Try resetting filters or add a new employee to get started.</p>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="employee-table">
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Mobile</th>
              <th>Joining Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td>
                  <div className="emp-name-cell">
                    <span className="emp-name">{emp.fullName}</span>
                    <span className="emp-email">{emp.email}</span>
                  </div>
                </td>
                <td>{emp.department}</td>
                <td>{emp.designation}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{emp.mobile}</td>
                <td>{formatDate(emp.joiningDate)}</td>
                <td>
                  <span className={`badge badge-${emp.status.toLowerCase()}`}>
                    {emp.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn btn-secondary btn-icon"
                      onClick={() => onEdit(emp)}
                      title="Edit Employee"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-danger btn-icon"
                      onClick={() => onDelete(emp.id)}
                      title="Delete Employee"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeTable;
