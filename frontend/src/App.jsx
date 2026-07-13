import React, { useState, useEffect, useCallback } from 'react';
import StatCard from './components/StatCard';
import EmployeeTable from './components/EmployeeTable';
import EmployeeFormModal, { DEPARTMENTS } from './components/EmployeeFormModal';
import Toast from './components/Toast';
import { apiService } from './services/api';
import './css/styles.css';

function App() {
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  
  // Filters State
  const [filters, setFilters] = useState({
    search: '',
    department: 'All',
    status: 'All'
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Helper to add toast notifications
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch employees and statistics
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Run stats and list calls in parallel
      const [statsRes, employeesRes] = await Promise.all([
        apiService.getStats(),
        apiService.getEmployees(filters)
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (employeesRes.success) setEmployees(employeesRes.data);
    } catch (err) {
      showToast(err.message || 'Failed to load system data.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  // Initial load and filter changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Debounced search logic could go here, but since this is local SQLite,
  // query is fast enough to do on input changes or simple forms.
  const handleSearchChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      search: e.target.value
    }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddClick = () => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      try {
        const res = await apiService.deleteEmployee(id);
        if (res.success) {
          showToast('Employee deleted successfully.', 'success');
          loadData();
        }
      } catch (err) {
        showToast(err.message || 'Failed to delete employee.', 'danger');
      }
    }
  };

  const handleSaveEmployee = async (formData) => {
    try {
      if (selectedEmployee) {
        // Edit Mode
        const res = await apiService.updateEmployee(selectedEmployee.id, formData);
        if (res.success) {
          showToast('Employee updated successfully.', 'success');
          setIsModalOpen(false);
          loadData();
        }
      } else {
        // Add Mode
        const res = await apiService.createEmployee(formData);
        if (res.success) {
          showToast('Employee added successfully.', 'success');
          setIsModalOpen(false);
          loadData();
        }
      }
    } catch (err) {
      // Extract specific validation message if returned from backend
      if (err.errors && err.errors.length > 0) {
        showToast(err.errors[0], 'danger');
      } else {
        showToast(err.message || 'Failed to save employee details.', 'danger');
      }
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Panel */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo-icon">E</div>
          <span>EmpSphere</span>
        </div>
        <ul className="sidebar-menu">
          <li className="sidebar-item active">
            <span>📊</span> Dashboard
          </li>
          <li className="sidebar-item" onClick={handleAddClick}>
            <span>➕</span> Add Employee
          </li>
        </ul>
        <div className="sidebar-footer">
          <p>© 2026 EmpSphere Inc.</p>
          <p style={{ fontSize: '0.7rem', marginTop: '4px' }}>Version 1.0.0</p>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <header className="header">
          <div className="header-title">
            <h1>Employee Portal</h1>
          </div>
          <div className="user-profile">
            <div className="avatar">AD</div>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Admin User</span>
          </div>
        </header>

        <div className="content-body">
          {/* Dashboard Summary Statistics Grid */}
          <section className="stats-grid">
            <StatCard
              label="Total Employees"
              count={stats.total}
              icon="👥"
              type="total"
            />
            <StatCard
              label="Active Employees"
              count={stats.active}
              icon="🟢"
              type="active"
            />
            <StatCard
              label="Inactive Employees"
              count={stats.inactive}
              icon="🔴"
              type="inactive"
            />
          </section>

          {/* Control Bar (Search, Filters, Action Trigger) */}
          <section className="controls-card">
            <div className="filters-wrapper">
              <div className="search-input-group">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={filters.search}
                  onChange={handleSearchChange}
                  className="search-input"
                />
              </div>

              {/* Department Filter */}
              <select
                name="department"
                value={filters.department}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button className="btn btn-primary" onClick={handleAddClick}>
              <span>+</span> Add Employee
            </button>
          </section>

          {/* Employee Listings Table */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2rem', animation: 'spin 1.5s linear infinite', display: 'inline-block', marginBottom: '10px' }}>⏳</div>
              <p>Fetching records...</p>
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          ) : (
            <EmployeeTable
              employees={employees}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          )}
        </div>
      </main>

      {/* Form Dialog Modal */}
      <EmployeeFormModal
        employee={selectedEmployee}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEmployee}
      />

      {/* Toast Notification Container */}
      <div className="toast-container">
        {toasts.map((t) => (
          <Toast
            key={t.id}
            message={t.message}
            type={t.type}
            onClose={() => removeToast(t.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
