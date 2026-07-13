import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FolderOpen, Edit, Trash, Plus, FileText, Landmark } from 'lucide-react';
import { apiService } from '../../services/api';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null); // null for Add, dept object for Edit
  const [submitLoading, setSubmitLoading] = useState(false);

  // Form states
  const [departmentName, setDepartmentName] = useState('');
  const [departmentHead, setDepartmentHead] = useState('');
  const [description, setDescription] = useState('');

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await apiService.getDepartments();
      if (response.success) {
        setDepartments(response.data);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load departments list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenAdd = () => {
    setSelectedDept(null);
    setDepartmentName('');
    setDepartmentHead('');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept) => {
    setSelectedDept(dept);
    setDepartmentName(dept.departmentName);
    setDepartmentHead(dept.departmentHead);
    setDescription(dept.description || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete the department '${name}'?`)) {
      try {
        const response = await apiService.deleteDepartment(id);
        if (response.success) {
          toast.success(`Successfully deleted department '${name}'`);
          fetchDepartments();
        }
      } catch (error) {
        // Show reassign warnings from backend if present
        if (error.errors && error.errors.length > 0) {
          toast.error(error.errors[0]);
        } else {
          toast.error(error.message || 'Failed to delete department.');
        }
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!departmentName.trim() || !departmentHead.trim()) {
      toast.error('Please fill in both the Department Name and Department Head.');
      return;
    }

    setSubmitLoading(true);
    try {
      const payload = {
        departmentName: departmentName.trim(),
        departmentHead: departmentHead.trim(),
        description: description.trim()
      };

      if (selectedDept) {
        // Edit Mode
        const response = await apiService.updateDepartment(selectedDept.id, payload);
        if (response.success) {
          toast.success(`Updated department '${departmentName}' successfully.`);
          setIsModalOpen(false);
          fetchDepartments();
        }
      } else {
        // Add Mode
        const response = await apiService.createDepartment(payload);
        if (response.success) {
          toast.success(`Created department '${departmentName}' successfully.`);
          setIsModalOpen(false);
          fetchDepartments();
        }
      }
    } catch (error) {
      if (error.errors && error.errors.length > 0) {
        toast.error(error.errors[0]);
      } else {
        toast.error(error.message || 'Failed to save department details.');
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Organization Departments</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Configure company divisions, department heads, and descriptions.</p>
        </div>
        <Button
          variant="primary"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
        >
          <Plus size={16} /> Add Department
        </Button>
      </div>

      {/* Main Grid table */}
      <Card>
        {loading ? (
          <Loader size="md" />
        ) : (
          <div className="overflow-x-auto relative rounded-xl border border-slate-100 dark:border-slate-700/50">
            {departments.length > 0 ? (
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold select-none">
                  <tr>
                    <th className="py-4 px-6 font-semibold">Department</th>
                    <th className="py-4 px-6 font-semibold">Department Head</th>
                    <th className="py-4 px-6 font-semibold">Description</th>
                    <th className="py-4 px-6 font-semibold">Total Employees</th>
                    <th className="py-4 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {departments.map((dept) => (
                    <tr key={dept.id} className="bg-white dark:bg-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <Landmark size={16} className="text-blue-600 dark:text-blue-400 shrink-0" />
                        {dept.departmentName}
                      </td>
                      <td className="py-4 px-6 text-slate-600 dark:text-slate-400 font-semibold">{dept.departmentHead}</td>
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-450 max-w-xs truncate">{dept.description || 'No description provided.'}</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400">
                          {dept.employeeCount || 0} Employees
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleOpenEdit(dept)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:text-amber-400 dark:hover:bg-amber-950/30 transition-all cursor-pointer"
                            title="Edit Department"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(dept.id, dept.departmentName)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                            title="Delete Department"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-3xl mb-4">🏢</div>
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">No Departments Found</h4>
                <p className="text-xs text-slate-400 mt-1">Add a new department to get started.</p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Add / Edit Dialog Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDept ? 'Modify Department' : 'Create Department'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Department Name</label>
            <input
              type="text"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              placeholder="e.g. IT, HR, Finance"
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              required
            />
          </div>

          {/* Head */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Department Head</label>
            <input
              type="text"
              value={departmentHead}
              onChange={(e) => setDepartmentHead(e.target.value)}
              placeholder="e.g. Jane Smith"
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              required
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a brief summary of the division duties..."
              rows={3}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={submitLoading}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitLoading}
              className="cursor-pointer"
            >
              {selectedDept ? 'Save Changes' : 'Create Department'}
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Departments;
