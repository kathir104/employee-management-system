import React from 'react';
import { DEPARTMENTS, STATUS_OPTIONS } from '../../constants';

const FilterBar = ({ 
  selectedDepartment, 
  onDepartmentChange, 
  selectedStatus, 
  onStatusChange 
}) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Department Select */}
      <select
        value={selectedDepartment}
        onChange={(e) => onDepartmentChange(e.target.value)}
        className="px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 cursor-pointer transition-all"
      >
        <option value="All">All Departments</option>
        {DEPARTMENTS.map((dept) => (
          <option key={dept} value={dept}>
            {dept}
          </option>
        ))}
      </select>

      {/* Status Select */}
      <select
        value={selectedStatus}
        onChange={(e) => onStatusChange(e.target.value)}
        className="px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 cursor-pointer transition-all"
      >
        <option value="All">All Statuses</option>
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FilterBar;
