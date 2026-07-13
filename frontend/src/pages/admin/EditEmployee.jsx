import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card/Card';
import EmployeeForm from '../../components/EmployeeForm/EmployeeForm';
import Loader from '../../components/Loader/Loader';

const EditEmployee = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const navigate = useNavigate();

  const handleCancel = () => {
    if (user.role === 'Admin') navigate('/admin/employees');
    else navigate('/manager/employees');
  };

  useEffect(() => {
    const fetchEmployeeData = async () => {
      try {
        const response = await apiService.getEmployeeById(id);
        if (response.success) {
          setEmployee(response.data);
        }
      } catch (error) {
        toast.error('Failed to load employee details for editing.');
        handleCancel();
      } finally {
        setFetchLoading(false);
      }
    };
    fetchEmployeeData();
  }, [id]);

  const handleSubmit = async (formData) => {
    setSubmitLoading(true);
    try {
      const response = await apiService.updateEmployee(id, formData);
      if (response.success) {
        toast.success(`Updated details for ${response.data.fullName} successfully!`);
        handleCancel();
      }
    } catch (error) {
      if (error.errors && error.errors.length > 0) {
        toast.error(error.errors[0]);
      } else {
        toast.error(error.message || 'Failed to update employee details.');
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  if (fetchLoading) {
    return <Loader fullPage={true} size="lg" />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Modify Employee Profile</h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Alter details, adjust security roles, or set new passwords.</p>
      </div>

      <Card>
        <EmployeeForm
          initialData={employee}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={submitLoading}
          isEdit={true}
        />
      </Card>
    </div>
  );
};

export default EditEmployee;
