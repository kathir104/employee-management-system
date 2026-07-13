import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FileText, Download, Printer, BarChart2, CheckCircle2, AlertTriangle, Users, Landmark } from 'lucide-react';
import { apiService } from '../../services/api';
import { exportToCSV } from '../../utils/csvExport';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportsData = async () => {
      try {
        const response = await apiService.getAdminDashboard();
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        toast.error('Failed to load reports metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchReportsData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = async () => {
    try {
      const response = await apiService.getEmployees({ limit: 10000 });
      if (response.success && response.data.length > 0) {
        exportToCSV(response.data, 'hrms_comprehensive_report.csv');
        toast.success('Successfully exported report to CSV!');
      } else {
        toast.warn('No employee records available to export.');
      }
    } catch (err) {
      toast.error('Failed to export employee report.');
    }
  };

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  const { statistics = {}, departmentDistribution = [] } = stats || {};

  return (
    <div className="space-y-6 print:p-0">
      
      {/* Title & Action Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">HR Intelligence Reports</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Audit company distributions, active status ratios, and print reports.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={handlePrint}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <Printer size={16} /> Print / Export PDF
          </Button>
          <Button
            variant="primary"
            onClick={handleExportCSV}
            className="flex items-center gap-2 text-xs py-2 cursor-pointer shadow-xs"
          >
            <Download size={16} /> Export CSV
          </Button>
        </div>
      </div>

      {/* Print Document Header */}
      <div className="hidden print:block border-b-2 border-slate-300 pb-5 mb-8">
        <h1 className="text-3xl font-black tracking-tight text-slate-850">EmpSphere Systems Co.</h1>
        <p className="text-xs text-slate-500 mt-1">Audit Summary Profile Report • Date: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Total Staff */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 rounded-2xl shrink-0">
            <Users size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Company headcount</span>
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-150 mt-1">{statistics.total || 0} Employees</h4>
          </div>
        </div>

        {/* Active Ratio */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 rounded-2xl shrink-0">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Status Count</span>
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-150 mt-1">{statistics.active || 0} Active ({statistics.total ? Math.round((statistics.active / statistics.total) * 100) : 0}%)</h4>
          </div>
        </div>

        {/* Inactive Ratio */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center gap-4">
          <div className="p-3.5 bg-red-50 text-red-500 dark:bg-red-950/30 rounded-2xl shrink-0">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inactive Status Count</span>
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-150 mt-1">{statistics.inactive || 0} Inactive ({statistics.total ? Math.round((statistics.inactive / statistics.total) * 100) : 0}%)</h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Department-wise distributions list */}
        <Card title="Department Distribution Summary" headerActions={<Landmark size={16} className="text-blue-600" />}>
          <div className="space-y-4">
            {departmentDistribution.map((dept, idx) => {
              const pct = statistics.total ? Math.round((dept.count / statistics.total) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-750 dark:text-slate-300">{dept.department}</span>
                    <span className="font-semibold text-slate-400">{dept.count} Employees ({pct}%)</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 dark:bg-blue-500 rounded-full" 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              );
            })}
            {departmentDistribution.length === 0 && (
              <p className="text-center py-6 text-slate-400 text-sm">No department data recorded.</p>
            )}
          </div>
        </Card>

        {/* Company Active/Inactive Summary Chart */}
        <Card title="Status Ratios Analytics" headerActions={<BarChart2 size={16} className="text-emerald-500" />}>
          <div className="flex flex-col items-center justify-center py-6 space-y-4">
            <div className="flex items-center gap-8 w-full max-w-xs">
              <div className="flex-1 text-center bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-100/50 dark:border-emerald-900/30">
                <span className="text-[10px] font-bold text-emerald-600 block uppercase tracking-wider">Active Staff</span>
                <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1.5 block">{statistics.active || 0}</span>
              </div>
              <div className="flex-1 text-center bg-red-50 dark:bg-red-950/20 p-4 rounded-2xl border border-red-100/50 dark:border-red-900/30">
                <span className="text-[10px] font-bold text-red-500 block uppercase tracking-wider">Inactive Staff</span>
                <span className="text-3xl font-extrabold text-red-500 dark:text-red-400 mt-1.5 block">{statistics.inactive || 0}</span>
              </div>
            </div>
            
            {/* Visual Progress ring simulator */}
            <div className="w-full max-w-sm pt-4 border-t border-slate-50 dark:border-slate-700/50">
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
                <span>Engagement Rate</span>
                <span className="font-bold text-emerald-600">{statistics.total ? Math.round((statistics.active / statistics.total) * 100) : 0}% Active</span>
              </div>
            </div>
          </div>
        </Card>

      </div>

    </div>
  );
};

export default Reports;
