import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { apiService } from '../../services/api';
import Card from '../../components/Card/Card';
import EmployeeForm from '../../components/EmployeeForm/EmployeeForm';
import Loader from '../../components/Loader/Loader';

const EditEmployee = () => {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await apiService.getEmployeeById(id);
        if (response.success) {
          setEmployee(response.data);
        }
      } catch (error) {
        toast.error(error.message || 'Failed to fetch employee details.');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, navigate]);

  const handleFormSubmit = async (formData) => {
    setSubmitLoading(true);
    try {
      const response = await apiService.updateEmployee(id, formData);
      if (response.success) {
        toast.success('Successfully updated employee details!');
        navigate('/employees');
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((err) => toast.error(err));
      } else {
        toast.error(error.message || 'Failed to update employee details.');
      }
    } finally {
      setSubmitLoading(false);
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
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Edit Profile</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Modify staff attributes and profile photos.</p>
        </div>
      </div>

      {/* Content Form Box */}
      {loading ? (
        <Loader size="md" />
      ) : (
        <Card>
          <EmployeeForm
            initialData={employee}
            onSubmit={handleFormSubmit}
            onCancel={() => navigate('/employees')}
            loading={submitLoading}
          />
        </Card>
      )}

    </div>
  );
};

export default EditEmployee;
