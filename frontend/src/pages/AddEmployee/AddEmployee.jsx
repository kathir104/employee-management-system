import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { apiService } from '../../services/api';
import Card from '../../components/Card/Card';
import EmployeeForm from '../../components/EmployeeForm/EmployeeForm';

const AddEmployee = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    try {
      const response = await apiService.createEmployee(formData);
      if (response.success) {
        toast.success('Successfully onboarded new employee!');
        navigate('/employees');
      }
    } catch (error) {
      // Show validation errors from backend if present
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((err) => toast.error(err));
      } else {
        toast.error(error.message || 'Failed to create employee record.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Back Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/employees')}
          className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 shadow-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Onboard Employee</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Register a new staff entry to the workspace.</p>
        </div>
      </div>

      {/* Form Container */}
      <Card>
        <EmployeeForm 
          onSubmit={handleFormSubmit}
          onCancel={() => navigate('/employees')}
          loading={loading}
        />
      </Card>

    </div>
  );
};

export default AddEmployee;
