import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';
import { getInitials } from '../../components/EmployeeTable/EmployeeTable';
import { Mail, Phone, Calendar, Briefcase, Award, Home, LifeBuoy, Key, UserCheck } from 'lucide-react';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form edit states
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [password, setPassword] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.getEmployeeDashboard();
      if (response.success) {
        setData(response.data);
        setAddress(response.data.profile.address || '');
        setEmergencyContact(response.data.profile.emergencyContact || '');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch personal dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateDetails = async (e) => {
    e.preventDefault();
    if (!address.trim() && !emergencyContact.trim() && !password.trim()) {
      toast.warning('No modifications were entered.');
      return;
    }

    setUpdateLoading(true);
    try {
      const formData = new FormData();
      formData.append('address', address.trim());
      formData.append('emergencyContact', emergencyContact.trim());
      if (password.trim()) {
        formData.append('password', password.trim());
      }

      // Call update employee endpoint for own ID
      const response = await apiService.updateEmployee(data.profile.id, formData);
      if (response.success) {
        toast.success('Successfully updated your profile information!');
        setPassword(''); // clear password field
        fetchDashboardData();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update personal details.');
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  const { profile = {}, department = {}, teammates = [], teammatesCount = 0 } = data || {};

  return (
    <div className="space-y-6">
      
      {/* Welcome Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
          Welcome, <span className="text-blue-600 dark:text-blue-400 font-extrabold">{profile.fullName}</span>
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Access your credentials, teammate directories, and workspace forms.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Profile Card Detail Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="flex flex-col items-center text-center p-6">
            <div className="relative w-28 h-28 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-md mb-4">
              {profile.profileImage ? (
                <img 
                  src={profile.profileImage} 
                  alt={profile.fullName} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.parentNode.innerHTML = `<div class="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold flex items-center justify-center text-2xl shadow-xs">${getInitials(profile.fullName)}</div>`;
                  }}
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold flex items-center justify-center text-2xl shadow-xs">
                  {getInitials(profile.fullName)}
                </div>
              )}
            </div>

            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{profile.fullName}</h2>
            <span className="text-xs font-semibold text-slate-450 dark:text-slate-500">{profile.designation}</span>

            <span className="mt-3 inline-flex items-center px-2 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-emerald-500" />
              {profile.status}
            </span>

            {/* Micro Details list */}
            <div className="w-full text-left mt-6 space-y-3.5 text-xs text-slate-600 dark:text-slate-450 border-t border-slate-50 dark:border-slate-850 pt-5">
              <div className="flex items-center gap-2.5">
                <Mail size={15} className="text-slate-400" />
                <span className="truncate">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={15} className="text-slate-400" />
                <span>{profile.mobile}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase size={15} className="text-slate-400" />
                <span>{profile.department}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar size={15} className="text-slate-400" />
                <span>Joined {new Date(profile.joiningDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Teammates & Updates Form Panel */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Department Information Panel */}
          <Card title="My Department Info" headerActions={<Award size={16} className="text-blue-600" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Department Head</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{department.departmentHead || 'Jane Smith'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Members</span>
                <span className="font-bold text-slate-700 dark:text-slate-350">{teammatesCount + 1} employees</span>
              </div>
              <div className="sm:col-span-2 mt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Description</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{department.description || 'Information systems support.'}</span>
              </div>
            </div>
          </Card>

          {/* Form to update details */}
          <Card title="Update Personal Information">
            <form onSubmit={handleUpdateDetails} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Home Address */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Home size={13} /> Home Address
                    </div>
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 123 Pine St, San Francisco, CA"
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                  />
                </div>

                {/* Emergency Contact */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <LifeBuoy size={13} /> Emergency Contact Details
                    </div>
                  </label>
                  <input
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="e.g. Spouse: John Doe (+1555123456)"
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                  />
                </div>

                {/* Password Change */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Key size={13} /> Change Password
                    </div>
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password (min 6 char)"
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  type="submit"
                  variant="primary"
                  loading={updateLoading}
                  className="text-xs py-2 px-5 cursor-pointer shadow-xs"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Teammates List Directory */}
          <Card title="Department Teammates">
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {teammates.length > 0 ? (
                teammates.map((mate) => (
                  <div key={mate.id} className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-2 text-xs">
                    <div className="flex items-center gap-3">
                      {mate.profileImage ? (
                        <img
                          src={mate.profileImage}
                          alt={mate.fullName}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.parentNode.innerHTML = `<div class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-xs shadow-xs">${getInitials(mate.fullName)}</div>`;
                          }}
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-xs shadow-xs">
                          {getInitials(mate.fullName)}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{mate.fullName}</span>
                        <span className="text-[10px] text-slate-400">{mate.designation}</span>
                      </div>
                    </div>
                    <div className="flex flex-col text-right text-[10px] text-slate-400">
                      <span>{mate.email}</span>
                      <span>{mate.mobile}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-sm">You are the only member in this department.</div>
              )}
            </div>
          </Card>

        </div>
      </div>

    </div>
  );
};

export default EmployeeDashboard;
