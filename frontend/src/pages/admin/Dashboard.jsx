import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Building, 
  UserPlus, 
  ListCollapse, 
  TrendingUp, 
  PieChart,
  ShieldCheck,
  Activity,
  FolderOpen,
  FileText
} from 'lucide-react';
import { toast } from 'react-toastify';
import { apiService } from '../../services/api';
import DashboardCard from '../../components/DashboardCard/DashboardCard';
import Card from '../../components/Card/Card';
import Loader from '../../components/Loader/Loader';
import Button from '../../components/Button/Button';
import { getInitials } from '../../components/EmployeeTable/EmployeeTable';

// Chart.js Registrations
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiService.getAdminDashboard();
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        toast.error(error.message || 'Failed to fetch Admin dashboard stats.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  const { 
    statistics = {}, 
    departmentDistribution = [], 
    monthlyTrend = [], 
    recentEmployees = [],
    recentActivities = []
  } = stats || {};

  // Formulate Pie Chart Data (Dept Distribution)
  const pieData = {
    labels: departmentDistribution.map((item) => item.department),
    datasets: [
      {
        data: departmentDistribution.map((item) => item.count),
        backgroundColor: ['#2563EB', '#22C55E', '#EF4444', '#F59E0B', '#8B5CF6', '#EC4899', '#64748B'],
        borderWidth: 1,
        borderColor: '#ffffff'
      }
    ]
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          boxWidth: 12,
          font: { size: 11, weight: 'semibold' },
          color: document.documentElement.classList.contains('dark') ? '#cbd5e1' : '#475569'
        }
      }
    }
  };

  // Formulate Line Chart Data (Monthly Joining Trend)
  const lineData = {
    labels: monthlyTrend.length > 0 ? monthlyTrend.map((item) => item.label) : ['No Data'],
    datasets: [
      {
        label: 'Employees Joined',
        data: monthlyTrend.length > 0 ? monthlyTrend.map((item) => item.count) : [0],
        fill: true,
        borderColor: '#2563EB',
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        tension: 0.35,
        pointBackgroundColor: '#2563EB',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: document.documentElement.classList.contains('dark') ? '#334155' : '#f1f5f9' },
        ticks: { stepSize: 1, color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#64748b' }
      },
      x: {
        grid: { display: false },
        ticks: { color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#64748b' }
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Admin Console</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Global aggregates, HR reports, and audit logs.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate('/admin/departments')}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <FolderOpen size={15} /> Add Department
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate('/admin/reports')}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <FileText size={15} /> Generate Report
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate('/admin/employees')}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <ListCollapse size={15} /> Manage Directory
          </Button>
        </div>
      </div>

      {/* Stats counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <DashboardCard label="Total Staff" count={statistics.total || 0} icon={Users} color="blue" />
        <DashboardCard label="Active Staff" count={statistics.active || 0} icon={UserCheck} color="emerald" />
        <DashboardCard label="Inactive Staff" count={statistics.inactive || 0} icon={UserX} color="amber" />
        <DashboardCard label="Managers" count={statistics.managers || 0} icon={ShieldCheck} color="indigo" />
        <DashboardCard label="Departments" count={statistics.departments || 0} icon={Building} color="blue" />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Monthly Onboarding Trend" headerActions={<TrendingUp size={16} className="text-blue-600" />}>
            <div className="h-[285px] w-full relative">
              <Line data={lineData} options={lineOptions} />
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card title="Staff by Department" headerActions={<PieChart size={16} className="text-emerald-500" />}>
            <div className="h-[285px] w-full relative">
              {departmentDistribution.length > 0 ? (
                <Pie data={pieData} options={pieOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">No departments configured yet</div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Employees and Audit Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Table of new employees */}
        <div className="lg:col-span-2">
          <Card title="Recent Onboarding List">
            <div className="overflow-x-auto">
              {recentEmployees.length > 0 ? (
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-700/50 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                      <th className="pb-3 pr-4">Employee</th>
                      <th className="pb-3 px-4">Department</th>
                      <th className="pb-3 px-4">Designation</th>
                      <th className="pb-3 pl-4 text-right">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                    {recentEmployees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
                        <td className="py-3.5 pr-4 flex items-center gap-3">
                          {emp.profileImage ? (
                            <img
                              src={emp.profileImage}
                              alt={emp.fullName}
                              className="w-8 h-8 rounded-full object-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.parentNode.innerHTML = `<div class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-xs shadow-xs">${getInitials(emp.fullName)}</div>`;
                              }}
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-xs shadow-xs">
                              {getInitials(emp.fullName)}
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{emp.fullName}</span>
                            <span className="text-[11px] text-slate-400">{emp.email}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium">{emp.department}</td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{emp.designation}</td>
                        <td className="py-3.5 pl-4 text-right">
                          <button
                            onClick={() => navigate(`/admin/employees/view/${emp.id}`)}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
                          >
                            Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-6 text-slate-400">No recent onboarding.</div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Activity stubs */}
        <div className="lg:col-span-1">
          <Card title="System Audit Logs" headerActions={<Activity size={16} className="text-blue-600" />}>
            <div className="space-y-4">
              {recentActivities.map((act, idx) => (
                <div key={idx} className="flex gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-700 dark:text-slate-300">{act.message}</p>
                    <p className="text-[10px] text-slate-400">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
