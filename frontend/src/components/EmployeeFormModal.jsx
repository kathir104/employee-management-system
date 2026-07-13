import React, { useState, useEffect } from 'react';

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations'
];

const EmployeeFormModal = ({ employee, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    department: '',
    designation: '',
    joiningDate: '',
    status: 'Active'
  });

  const [validationErrors, setValidationErrors] = useState([]);

  // Load employee details if in edit mode
  useEffect(() => {
    if (employee) {
      setFormData({
        fullName: employee.fullName || '',
        email: employee.email || '',
        mobile: employee.mobile || '',
        department: employee.department || '',
        designation: employee.designation || '',
        joiningDate: employee.joiningDate || '',
        status: employee.status || 'Active'
      });
    } else {
      // Default empty form for Add mode
      setFormData({
        fullName: '',
        email: '',
        mobile: '',
        department: '',
        designation: '',
        joiningDate: new Date().toISOString().split('T')[0], // Default to today's date
        status: 'Active'
      });
    }
    setValidationErrors([]);
  }, [employee, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const errors = [];
    const { fullName, email, mobile, department, designation, joiningDate } = formData;

    if (!fullName || fullName.trim().length < 2) {
      errors.push('Full Name is required and must be at least 2 characters.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      errors.push('Please enter a valid Email Address.');
    }

    const mobileRegex = /^\+?[0-9\s\-]{8,15}$/;
    if (!mobile || !mobileRegex.test(mobile.trim())) {
      errors.push('Please enter a valid Mobile Number (8-15 digits).');
    }

    if (!department) {
      errors.push('Please select a Department.');
    }

    if (!designation || designation.trim() === '') {
      errors.push('Designation is required.');
    }

    if (!joiningDate) {
      errors.push('Joining Date is required.');
    }

    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (errors.length > 0) {
      setValidationErrors(errors);
      // Scroll modal body to top to see validation errors
      const modalBody = document.querySelector('.modal-body');
      if (modalBody) modalBody.scrollTop = 0;
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{employee ? 'Edit Employee' : 'Add Employee'}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {validationErrors.length > 0 && (
              <div className="error-summary">
                <div className="error-summary-title">
                  ⚠️ Validation Failures
                </div>
                <ul>
                  {validationErrors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="form-grid">
              {/* Full Name */}
              <div className="form-group full-width">
                <label className="form-label">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. John Doe"
                  autoFocus
                />
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. john.doe@company.com"
                />
              </div>

              {/* Mobile */}
              <div className="form-group">
                <label className="form-label">
                  Mobile Number <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. +1234567890"
                />
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label">
                  Department <span className="required">*</span>
                </label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="">-- Select Department --</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Designation */}
              <div className="form-group">
                <label className="form-label">
                  Designation <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. Software Engineer"
                />
              </div>

              {/* Joining Date */}
              <div className="form-group">
                <label className="form-label">
                  Joining Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              {/* Status */}
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {employee ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeFormModal;
export { DEPARTMENTS };
