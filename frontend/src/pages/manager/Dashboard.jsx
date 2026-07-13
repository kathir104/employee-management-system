import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserCheck, UserX, TrendingUp, ListCollapse } from 'lucide-react';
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
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const ManagerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiService.getManagerDashboard();
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        toast.error(error.message || 'Failed to load team metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  const { department = 'Not Assigned', statistics = {}, teamEmployees = [], monthlyTrend = [] } = stats || {};

  // Formulate Line Chart Data (Department Hiring Trend)
  const lineData = {
    labels: monthlyTrend.length > 0 ? monthlyTrend.map((item) => item.label) : ['No Data'],
    datasets: [
      {
        label: 'Team Onboarding',
        data: monthlyTrend.length > 0 ? monthlyTrend.map((item) => item.count) : [0],
        fill: true,
        borderColor: '#10B981', // Emerald theme for manager
        backgroundColor: 'rgba(16, 185, 129, 0.08)',
        tension: 0.35,
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4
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
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Team Workspace: <span className="text-blue-600 dark:text-blue-400 font-extrabold">{department}</span>
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Review department metrics and team details.</p>
        </div>
        <Button
          variant="primary"
          onClick={() => navigate('/manager/employees')}
          className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
        >
          <ListCollapse size={15} /> Manage Department Team
        </Button>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <DashboardCard
          label="Total Team Members"
          count={statistics.totalTeam || 0}
          icon={Users}
          color="blue"
        />
        <DashboardCard
          label="Active Teammates"
          count={statistics.activeTeam || 0}
          icon={UserCheck}
          color="emerald"
        />
        <DashboardCard
          label="Inactive Teammates"
          count={statistics.inactiveTeam || 0}
          icon={UserX}
          color="amber"
        />
      </div>

      {/* Hiring trend chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Department Hiring Growth" headerActions={<TrendingUp size={16} className="text-emerald-500" />}>
            <div className="h-[280px] w-full relative">
              <Line data={lineData} options={lineOptions} />
            </div>
          </Card>
        </div>

        {/* Teammates List Panel */}
        <div className="lg:col-span-1">
          <Card title="My Team Roster">
            <div className="space-y-3.5 overflow-y-auto max-h-[280px]">
              {teamEmployees.length > 0 ? (
                teamEmployees.map((emp) => (
                  <div key={emp.id} className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                    <div className="flex items-center gap-3">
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
                      <div className="flex flex-col text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{emp.fullName}</span>
                        <span className="text-slate-400">{emp.designation}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider
                      ${emp.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}
                    `}>
                      {emp.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-sm">No team members onboarded.</div>
              )}
            </div>
          </Card>
        </div>
      </div>

    </div>
  );
};

export default ManagerDashboard;
