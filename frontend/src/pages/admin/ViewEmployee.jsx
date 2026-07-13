import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  ArrowLeft, 
  Edit3, 
  Mail, 
  Phone, 
  Briefcase, 
  Calendar, 
  ShieldCheck, 
  Home, 
  LifeBuoy, 
  UserCheck 
} from 'lucide-react';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';
import { getInitials } from '../../components/EmployeeTable/EmployeeTable';

const ViewEmployee = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleBack = () => {
    if (user.role === 'Admin') navigate('/admin/employees');
    else navigate('/manager/employees');
  };

  const handleEdit = () => {
    if (user.role === 'Admin') navigate(`/admin/employees/edit/${id}`);
    else navigate(`/manager/employees/edit/${id}`);
  };

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await apiService.getEmployeeById(id);
        if (response.success) {
          setEmployee(response.data);
        }
      } catch (error) {
        toast.error('Failed to load employee profile details.');
        handleBack();
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  if (!employee) {
    return null;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Title Header with Edit and Back */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer select-none transition-colors"
        >
          <ArrowLeft size={16} /> Back to Directory
        </button>
        
        <Button
          variant="primary"
          onClick={handleEdit}
          className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
        >
          <Edit3 size={15} /> Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Card: Summary & Avatar */}
        <div className="lg:col-span-1">
          <Card className="flex flex-col items-center text-center p-6">
            <div className="relative w-28 h-28 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-md mb-4">
              {employee.profileImage ? (
                <img 
                  src={employee.profileImage} 
                  alt={employee.fullName} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.parentNode.innerHTML = `<div class="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold flex items-center justify-center text-2xl shadow-xs">${getInitials(employee.fullName)}</div>`;
                  }}
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold flex items-center justify-center text-2xl shadow-xs">
                  {getInitials(employee.fullName)}
                </div>
              )}
            </div>

            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{employee.fullName}</h2>
            <span className="text-xs text-slate-450 dark:text-slate-500 font-medium">{employee.designation}</span>

            <span className={`mt-3 inline-flex items-center px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider
              ${employee.status === 'Active' 
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'}
            `}>
              <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${employee.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {employee.status}
            </span>

            <div className="w-full text-left mt-6 space-y-3 pt-5 border-t border-slate-150 dark:border-slate-800 text-xs text-slate-655 dark:text-slate-400">
              <div className="flex items-center gap-2.5 truncate">
                <Mail size={14} className="text-slate-400 shrink-0" />
                <span className="truncate">{employee.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="text-slate-400 shrink-0" />
                <span>{employee.mobile}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase size={14} className="text-slate-400 shrink-0" />
                <span>{employee.department}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar size={14} className="text-slate-400 shrink-0" />
                <span>Joined {new Date(employee.joiningDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Card: Full Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          
          <Card title="Corporate Details" headerActions={<UserCheck size={16} className="text-blue-600" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Security Access Role</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{employee.role || 'Employee'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Department Unit</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{employee.department}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Corporate Title</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{employee.designation}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Onboarding Date</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{new Date(employee.joiningDate).toLocaleDateString()}</span>
              </div>
            </div>
          </Card>

          <Card title="Personal Information" headerActions={<Home size={16} className="text-emerald-500" />}>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Residential Address</span>
                <span className="font-bold text-slate-700 dark:text-slate-350 leading-relaxed block mt-1">
                  {employee.address || 'No registered address on file.'}
                </span>
              </div>
              <div className="border-t border-slate-50 dark:border-slate-800 pt-3.5 flex gap-2.5 items-start">
                <LifeBuoy size={18} className="text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Emergency Coordinates</span>
                  <span className="font-bold text-slate-750 dark:text-slate-350 block mt-1">
                    {employee.emergencyContact || 'No emergency contacts registered.'}
                  </span>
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
