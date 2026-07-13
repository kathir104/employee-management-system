import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Download, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { exportToCSV } from '../../utils/csvExport';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import SearchBar from '../../components/SearchBar/SearchBar';
import FilterBar from '../../components/FilterBar/FilterBar';
import EmployeeTable from '../../components/EmployeeTable/EmployeeTable';
import Pagination from '../../components/Pagination/Pagination';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';

const Employees = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Filters and Query State
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  // Confirmation Modal Delete States
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // If Manager, retrieve their department first to lock down listing
  useEffect(() => {
    const lockManagerDepartment = async () => {
      if (user && user.role === 'Manager') {
        try {
          const stats = await apiService.getManagerDashboard();
          if (stats.success && stats.data.department) {
            setDepartment(stats.data.department);
          }
        } catch (err) {
          console.error('Failed to resolve manager department scope:', err.message);
        }
      }
    };
    lockManagerDepartment();
  }, [user]);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getEmployees({
        search,
        department,
        status,
        sortBy,
        sortOrder,
        page,
        limit
      });
      if (response.success) {
        setEmployees(response.data);
        setPagination({
          total: response.pagination.total,
          pages: response.pagination.pages
        });
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch employee list.');
    } finally {
      setLoading(false);
    }
  }, [search, department, status, sortBy, sortOrder, page, limit]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // Handles sorting toggles
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleExportCSV = async () => {
    try {
      const response = await apiService.getEmployees({ department, status, limit: 10000 });
      if (response.success && response.data.length > 0) {
        exportToCSV(response.data, 'employees_export.csv');
        toast.success('Successfully exported records to CSV!');
      } else {
        toast.warn('No records matches filters to export.');
      }
    } catch (err) {
      toast.error('Failed to export employee lists.');
    }
  };

  const handleOpenDelete = (emp) => {
    setEmployeeToDelete(emp);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!employeeToDelete) return;
    setDeleteLoading(true);
    try {
      const response = await apiService.deleteEmployee(employeeToDelete.id);
      if (response.success) {
        toast.success(`Successfully deleted profile of ${employeeToDelete.fullName}`);
        setDeleteModalOpen(false);
        setEmployeeToDelete(null);
        fetchEmployees();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete employee profile.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleAddRedirect = () => {
    if (user.role === 'Admin') navigate('/admin/employees/add');
    else navigate('/manager/employees/add');
  };

  const handleViewRedirect = (id) => {
    if (user.role === 'Admin') navigate(`/admin/employees/view/${id}`);
    else navigate(`/manager/employees/view/${id}`);
  };

  const handleEditRedirect = (id) => {
    if (user.role === 'Admin') navigate(`/admin/employees/edit/${id}`);
    else navigate(`/manager/employees/edit/${id}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Employees Directory</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {user && user.role === 'Manager' 
              ? `Manage and onboard members for department team.` 
              : `Review detailed records, update roles and manage credentials.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={handleExportCSV}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <Download size={16} /> Export CSV
          </Button>
          <Button
            variant="primary"
            onClick={handleAddRedirect}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <UserPlus size={16} /> Add Employee
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email, designation..." />
        </div>
        <div className="md:col-span-2">
          <FilterBar
            selectedDept={department}
            onDeptChange={setDepartment}
            selectedStatus={status}
            onStatusChange={setStatus}
            disableDeptSelect={user && user.role === 'Manager'} // Disable changing department for Managers!
          />
        </div>
      </div>

      {/* Directory Table */}
      <Card>
        {loading ? (
          <Loader size="md" />
        ) : (
          <>
            <EmployeeTable
              employees={employees}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onView={handleViewRedirect}
              onEdit={handleEditRedirect}
              onDelete={handleOpenDelete}
              hideDeleteAction={user && user.role === 'Manager'} // Hide delete trigger for Managers!
            />
            {pagination.pages > 1 && (
              <div className="mt-6 flex justify-end">
                <Pagination
                  currentPage={page}
                  totalPages={pagination.pages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </Card>

      {/* Delete Warning Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Profile Deletion"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-2xl border border-red-100/50 dark:border-red-900/30">
            <AlertTriangle size={24} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold">This operation is irreversible!</h4>
              <p className="text-xs leading-relaxed">
                You are about to delete the employee details and database authentication account for <strong>{employeeToDelete?.fullName}</strong>.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <Button
              variant="secondary"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleteLoading}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              loading={deleteLoading}
              className="cursor-pointer"
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default Employees;
