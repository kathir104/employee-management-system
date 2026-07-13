import React from 'react';

const DashboardCard = ({ label, count, icon: Icon, color = 'blue' }) => {
  const borderColors = {
    blue: 'border-l-blue-600 dark:border-l-blue-500',
    emerald: 'border-l-emerald-500',
    amber: 'border-l-amber-500',
    indigo: 'border-l-indigo-500'
  };

  const bgColors = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400'
  };

  return (
    <div className={`bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 border-l-4 ${borderColors[color]} flex items-center justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}>
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        <h4 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 leading-none">{count}</h4>
      </div>
      <div className={`p-3.5 rounded-2xl ${bgColors[color]} shrink-0 shadow-xs`}>
        <Icon size={24} />
      </div>
    </div>
  );
};

export default DashboardCard;
