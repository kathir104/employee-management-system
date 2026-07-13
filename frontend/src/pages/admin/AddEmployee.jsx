import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card/Card';
import EmployeeForm from '../../components/EmployeeForm/EmployeeForm';

const AddEmployee = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCancel = () => {
    if (user.role === 'Admin') navigate('/admin/employees');
    else navigate('/manager/employees');
  };

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const response = await apiService.createEmployee(formData);
      if (response.success) {
        toast.success(`Success! Onboarded account for ${response.data.fullName}`);
        handleCancel();
      }
    } catch (error) {
      if (error.errors && error.errors.length > 0) {
        toast.error(error.errors[0]);
      } else {
        toast.error(error.message || 'Failed to onboard new profile.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Onboard New Employee</h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Register detailed employee profile and create portal login credentials.</p>
      </div>

      <Card>
        <EmployeeForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
          isEdit={false}
        />
      </Card>
    </div>
  );
};

export default AddEmployee;
