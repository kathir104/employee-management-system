import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Mail, Phone, Calendar, Briefcase, Award, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { apiService } from '../../services/api';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';
import { getInitials } from '../../components/EmployeeTable/EmployeeTable';

const ViewEmployee = () => {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await apiService.getEmployeeById(id);
        if (response.success) {
          setEmployee(response.data);
        }
      } catch (error) {
        toast.error(error.message || 'Failed to load employee profile details.');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, navigate]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('en-US', options);
    } catch (e) {
      return dateStr;
    }
  };

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  if (!employee) return null;

  return (
    <div className="space-y-6">
      
      {/* Header and edit actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/employees')}
            className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 shadow-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Employee Profile</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Detailed directory profile information.</p>
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => navigate(`/employees/edit/${employee.id}`)}
          className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
        >
          <Edit2 size={16} /> Edit Profile
        </Button>
      </div>

      {/* Main Profile Info Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Card Summary Box */}
        <div className="md:col-span-1">
          <Card className="flex flex-col items-center text-center p-8">
            <div className="relative w-32 h-32 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-md mb-5">
              {employee.avatar ? (
                <img 
                  src={employee.avatar} 
                  alt={employee.fullName} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.parentNode.innerHTML = `<div class="w-32 h-32 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold flex items-center justify-center text-3xl shadow-xs">${getInitials(employee.fullName)}</div>`;
                  }}
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold flex items-center justify-center text-3xl shadow-xs">
                  {getInitials(employee.fullName)}
                </div>
              )}
            </div>

            <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{employee.fullName}</h2>
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 mt-1">{employee.designation}</span>

            <span className={`mt-4 inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider
              ${employee.status === 'Active'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                : 'bg-red-50 text-red-500 dark:bg-red-950/20 dark:text-red-400'
              }
            `}>
              <span className={`w-1.5 h-1.5 rounded-full mr-2 ${employee.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
              {employee.status}
            </span>
          </Card>
        </div>

        {/* Detailed profile credentials column */}
        <div className="md:col-span-2">
          <Card title="Employment Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
              
              {/* Email */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl">
                  <Mail size={18} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 break-all">{employee.email}</span>
                </div>
              </div>

              {/* Mobile */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl">
                  <Phone size={18} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Mobile Number</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{employee.mobile}</span>
                </div>
              </div>

              {/* Department */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl">
                  <Briefcase size={18} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Department</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{employee.department}</span>
                </div>
              </div>

              {/* Designation */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl">
                  <Award size={18} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Designation</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{employee.designation}</span>
                </div>
              </div>

              {/* Joining Date */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl">
                  <Calendar size={18} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Joining Date</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{formatDate(employee.joiningDate)}</span>
                </div>
              </div>

              {/* Account Created */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Profile Onboarded</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{formatDate(employee.createdAt)}</span>
                </div>
              </div>

            </div>
          </Card>
        </div>

      </div>

    </div>
  );
};

export default ViewEmployee;
