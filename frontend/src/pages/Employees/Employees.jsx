import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Download, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';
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
    // Reset page index on filter changes
    setPage(1);
  }, [search, department, status]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleExportCSV = async () => {
    try {
      // Fetch all matching records without pagination for download
      const response = await apiService.getEmployees({
        search,
        department,
        status,
        sortBy,
        sortOrder,
        limit: 10000 // Large limit to capture all
      });
      if (response.success && response.data.length > 0) {
        exportToCSV(response.data);
        toast.success('Successfully exported records to CSV!');
      } else {
        toast.warn('No records available to export.');
      }
    } catch (error) {
      toast.error('Failed to export employee list.');
    }
  };

  const openDeleteModal = (emp) => {
    setEmployeeToDelete(emp);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setEmployeeToDelete(null);
    setDeleteModalOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (!employeeToDelete) return;
    setDeleteLoading(true);
    try {
      const response = await apiService.deleteEmployee(employeeToDelete.id);
      if (response.success) {
        toast.success(`Successfully removed record for ${employeeToDelete.fullName}`);
        closeDeleteModal();
        fetchEmployees();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete employee profile.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Employee Directory</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Manage staff entries, filter categories, and export reports.</p>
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
            onClick={() => navigate('/employees/add')}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <UserPlus size={16} /> Add Employee
          </Button>
        </div>
      </div>

      {/* Filters and Table Container */}
      <Card>
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-6">
          <SearchBar 
            value={search} 
            onChange={setSearch} 
            placeholder="Search by name, email, or mobile..." 
          />
          <FilterBar
            selectedDepartment={department}
            onDepartmentChange={setDepartment}
            selectedStatus={status}
            onStatusChange={setStatus}
          />
        </div>

        {/* Content Listings Grid */}
        {loading ? (
          <Loader size="md" />
        ) : (
          <>
            <EmployeeTable
              employees={employees}
              onView={(id) => navigate(`/employees/view/${id}`)}
              onEdit={(id) => navigate(`/employees/edit/${id}`)}
              onDelete={openDeleteModal}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />

            <Pagination
              page={page}
              pages={pagination.pages}
              total={pagination.total}
              limit={limit}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      {/* Delete Confirmation Dialog Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Confirm Delete Profile"
        size="sm"
      >
        <div className="space-y-6 text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto text-xl">
            <AlertTriangle size={24} />
          </div>
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100">Are you absolutely sure?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You are about to delete employee <span className="font-bold text-slate-800 dark:text-slate-200">{employeeToDelete?.fullName}</span>. 
              This action cannot be undone.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
              disabled={deleteLoading}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              loading={deleteLoading}
              className="cursor-pointer"
            >
              Delete Profile
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default Employees;
