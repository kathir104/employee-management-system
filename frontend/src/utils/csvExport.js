// Helper to export employee array to CSV and trigger download
export const exportToCSV = (employees, fileName = 'employees_list.csv') => {
  if (!employees || employees.length === 0) return;

  const headers = [
    'Employee ID',
    'Full Name',
    'Email Address',
    'Mobile Number',
    'Department',
    'Designation',
    'Joining Date',
    'Status',
    'Created At'
  ];

  const rows = employees.map(emp => [
    emp.id || emp._id || '',
    `"${emp.fullName.replace(/"/g, '""')}"`,
    emp.email,
    emp.mobile,
    emp.department,
    `"${emp.designation.replace(/"/g, '""')}"`,
    new Date(emp.joiningDate).toISOString().split('T')[0],
    emp.status,
    new Date(emp.createdAt).toISOString().split('T')[0]
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
