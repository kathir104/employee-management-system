import React from 'react';
import { Eye, Edit2, Trash2, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react';

export const getInitials = (name) => {
  if (!name) return 'EE';
  const parts = name.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};


const EmployeeTable = ({ 
  employees, 
  onView, 
  onEdit, 
  onDelete, 
  sortBy, 
  sortOrder, 
  onSort,
  hideDeleteAction = false
}) => {

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('en-US', options);
    } catch (e) {
      return dateStr;
    }
  };

  const renderSortIndicator = (field) => {
    if (sortBy !== field) {
      return <ArrowUpDown size={14} className="ml-1 opacity-40 group-hover:opacity-100 transition-opacity" />;
    }
    return sortOrder === 'asc' 
      ? <ChevronUp size={14} className="ml-1 text-blue-600 dark:text-blue-400" />
      : <ChevronDown size={14} className="ml-1 text-blue-600 dark:text-blue-400" />;
  };

  if (employees.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-3xl mb-4">👥</div>
        <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">No Employee Records Found</h4>
        <p className="text-xs text-slate-400 mt-1">Try relaxing your search terms or filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto relative rounded-xl border border-slate-100 dark:border-slate-700/50">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold select-none">
          <tr>
            <th className="py-4 px-6 font-semibold">Avatar</th>
            <th 
              onClick={() => onSort('fullName')}
              className="py-4 px-6 font-semibold cursor-pointer group hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <div className="flex items-center">
                Employee {renderSortIndicator('fullName')}
              </div>
            </th>
            <th 
              onClick={() => onSort('department')}
              className="py-4 px-6 font-semibold cursor-pointer group hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <div className="flex items-center">
                Department {renderSortIndicator('department')}
              </div>
            </th>
            <th 
              onClick={() => onSort('designation')}
              className="py-4 px-6 font-semibold cursor-pointer group hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <div className="flex items-center">
                Designation {renderSortIndicator('designation')}
              </div>
            </th>
            <th className="py-4 px-6 font-semibold">Phone</th>
            <th 
              onClick={() => onSort('joiningDate')}
              className="py-4 px-6 font-semibold cursor-pointer group hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <div className="flex items-center">
                Joining Date {renderSortIndicator('joiningDate')}
              </div>
            </th>
            <th className="py-4 px-6 font-semibold">Status</th>
            <th className="py-4 px-6 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
          {employees.map((emp) => (
            <tr 
              key={emp.id}
              className="bg-white dark:bg-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors"
            >
              {/* Profile Avatar */}
              <td className="py-4 px-6">
                {emp.avatar ? (
                  <img
                    src={emp.avatar}
                    alt={emp.fullName}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-700"
                    onError={(e) => {
                      // Handle broken image links fallback
                      e.target.onerror = null;
                      e.target.parentNode.innerHTML = `<div class="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shadow-xs">${getInitials(emp.fullName)}</div>`;
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shadow-xs">
                    {getInitials(emp.fullName)}
                  </div>
                )}
              </td>

              {/* Name & Email */}
              <td className="py-4 px-6">
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800 dark:text-slate-100">{emp.fullName}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{emp.email}</span>
                </div>
              </td>

              {/* Department */}
              <td className="py-4 px-6 font-medium text-slate-700 dark:text-slate-300">
                {emp.department}
              </td>

              {/* Designation */}
              <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                {emp.designation}
              </td>

              {/* Phone */}
              <td className="py-4 px-6 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {emp.mobile}
              </td>

              {/* Joining Date */}
              <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                {formatDate(emp.joiningDate)}
              </td>

              {/* Status Badge */}
              <td className="py-4 px-6">
                <span className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider
                  ${emp.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                    : 'bg-red-50 text-red-500 dark:bg-red-950/20 dark:text-red-400'
                  }
                `}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${emp.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  {emp.status}
                </span>
              </td>

              {/* Action Buttons */}
              <td className="py-4 px-6 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1.5">
                  {/* View Details */}
                  <button
                    onClick={() => onView(emp.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-950/30 transition-all cursor-pointer"
                    title="View Employee Profile"
                  >
                    <Eye size={16} />
                  </button>

                  {/* Edit Profile */}
                  <button
                    onClick={() => onEdit(emp.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:text-amber-400 dark:hover:bg-amber-950/30 transition-all cursor-pointer"
                    title="Edit Profile"
                  >
                    <Edit2 size={16} />
                  </button>

                  {/* Delete Profile */}
                  {!hideDeleteAction && (
                    <button
                      onClick={() => onDelete(emp)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                      title="Delete Record"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeTable;
