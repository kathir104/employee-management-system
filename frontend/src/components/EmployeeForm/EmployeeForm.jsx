import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Upload, X, ArrowLeft, Home, LifeBuoy, Key, Shield } from 'lucide-react';
import { apiService } from '../../services/api';
import Button from '../Button/Button';
import { STATUS_OPTIONS } from '../../constants';

const EmployeeForm = ({ initialData, onSubmit, onCancel, loading, isEdit = false }) => {
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [departments, setDepartments] = useState(['IT', 'HR', 'Finance', 'Sales', 'Marketing']);

  // Fetch departments list from database
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await apiService.getDepartments();
        if (res.success && res.data.length > 0) {
          setDepartments(res.data.map(d => d.departmentName));
        }
      } catch (err) {
        console.error('Failed to load dynamic departments:', err.message);
      }
    };
    fetchDepts();
  }, []);

  // Yup validation rules
  const schema = yup.object().shape({
    fullName: yup.string()
      .required('Full Name is required')
      .min(2, 'Full Name must be at least 2 characters'),
    email: yup.string()
      .required('Email address is required')
      .email('Please enter a valid email address'),
    mobile: yup.string()
      .required('Mobile number is required')
      .matches(/^\+?[0-9\s\-]{8,15}$/, 'Mobile number must be a valid format (8-15 digits)'),
    department: yup.string()
      .required('Please select a department')
      .oneOf(departments, 'Invalid department selection'),
    designation: yup.string()
      .required('Designation is required')
      .min(2, 'Designation must be at least 2 characters'),
    joiningDate: yup.string()
      .required('Joining date is required'),
    status: yup.string()
      .required('Status is required')
      .oneOf(STATUS_OPTIONS, 'Invalid status'),
    role: yup.string()
      .required('Role is required')
      .oneOf(['Admin', 'Manager', 'Employee'], 'Invalid role'),
    address: yup.string().optional(),
    emergencyContact: yup.string().optional(),
    password: isEdit
      ? yup.string().optional()
      : yup.string().required('Password is required').min(6, 'Password must be at least 6 characters')
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      department: '',
      designation: '',
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      role: 'Employee',
      address: '',
      emergencyContact: '',
      password: ''
    }
  });

  // Hydrate form in Edit Mode
  useEffect(() => {
    if (initialData) {
      setValue('fullName', initialData.fullName || '');
      setValue('email', initialData.email || '');
      setValue('mobile', initialData.mobile || '');
      setValue('department', initialData.department || '');
      setValue('designation', initialData.designation || '');
      
      if (initialData.joiningDate) {
        const formattedDate = new Date(initialData.joiningDate).toISOString().split('T')[0];
        setValue('joiningDate', formattedDate);
      }
      
      setValue('status', initialData.status || 'Active');
      setValue('role', initialData.role || 'Employee');
      setValue('address', initialData.address || '');
      setValue('emergencyContact', initialData.emergencyContact || '');
      
      if (initialData.profileImage) {
        setAvatarPreview(initialData.profileImage);
      }
    }
  }, [initialData, setValue]);

  // Handle avatar photo changes
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    const fileInput = document.getElementById('avatar-input');
    if (fileInput) fileInput.value = '';
  };

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append('fullName', data.fullName);
    formData.append('email', data.email);
    formData.append('mobile', data.mobile);
    formData.append('department', data.department);
    formData.append('designation', data.designation);
    formData.append('joiningDate', data.joiningDate);
    formData.append('status', data.status);
    formData.append('role', data.role);
    formData.append('address', data.address || '');
    formData.append('emergencyContact', data.emergencyContact || '');
    
    if (data.password) {
      formData.append('password', data.password);
    }
    
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      
      {/* Avatar Photo Section */}
      <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-100 dark:border-slate-700/50">
        <div className="relative h-20 w-20 rounded-full bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center overflow-hidden shadow-xs shrink-0">
          {avatarPreview ? (
            <img src={avatarPreview} alt="Avatar Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl text-slate-400">👤</span>
          )}
        </div>
        <div className="flex flex-col gap-2 text-center sm:text-left">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Profile Picture (Optional)</span>
          <div className="inline-flex gap-2 justify-center sm:justify-start">
            <label className="px-3.5 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer shadow-xs transition-all">
              Upload Image
              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
            {avatarPreview && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                title="Remove Avatar Image"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <span className="text-[10px] text-slate-400">Supports PNG, JPG, or WEBP. Max size 5MB.</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Full Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Full Name</label>
          <input
            type="text"
            {...register('fullName')}
            placeholder="e.g. John Doe"
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
          {errors.fullName && <span className="text-[10px] font-bold text-red-500">{errors.fullName.message}</span>}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Email Address</label>
          <input
            type="email"
            {...register('email')}
            placeholder="e.g. john.doe@company.com"
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
          {errors.email && <span className="text-[10px] font-bold text-red-500">{errors.email.message}</span>}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">
            <div className="flex items-center gap-1">
              <Key size={12} /> {isEdit ? 'Change Password (Optional)' : 'Password'}
            </div>
          </label>
          <input
            type="password"
            {...register('password')}
            placeholder={isEdit ? 'Leave blank to keep password' : 'Enter login password'}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
          {errors.password && <span className="text-[10px] font-bold text-red-500">{errors.password.message}</span>}
        </div>

        {/* Mobile Number */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Mobile Number</label>
          <input
            type="text"
            {...register('mobile')}
            placeholder="e.g. +1234567890"
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
          {errors.mobile && <span className="text-[10px] font-bold text-red-500">{errors.mobile.message}</span>}
        </div>

        {/* Role Select Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">
            <div className="flex items-center gap-1">
              <Shield size={12} /> Portal Role
            </div>
          </label>
          <select
            {...register('role')}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all cursor-pointer"
          >
            <option value="Employee">Employee (Normal Workspace)</option>
            <option value="Manager">Manager (Department Team Leader)</option>
            <option value="Admin">Admin (Full Control Workspace)</option>
          </select>
          {errors.role && <span className="text-[10px] font-bold text-red-500">{errors.role.message}</span>}
        </div>

        {/* Department Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Department</label>
          <select
            {...register('department')}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all cursor-pointer"
          >
            <option value="">-- Choose Department --</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          {errors.department && <span className="text-[10px] font-bold text-red-500">{errors.department.message}</span>}
        </div>

        {/* Designation */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Designation</label>
          <input
            type="text"
            {...register('designation')}
            placeholder="e.g. Lead Architect"
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
          {errors.designation && <span className="text-[10px] font-bold text-red-500">{errors.designation.message}</span>}
        </div>

        {/* Joining Date */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Joining Date</label>
          <input
            type="date"
            {...register('joiningDate')}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all cursor-pointer"
          />
          {errors.joiningDate && <span className="text-[10px] font-bold text-red-500">{errors.joiningDate.message}</span>}
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">Engagement Status</label>
          <select
            {...register('status')}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all cursor-pointer"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          {errors.status && <span className="text-[10px] font-bold text-red-500">{errors.status.message}</span>}
        </div>

        {/* Address */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">
            <div className="flex items-center gap-1">
              <Home size={12} /> Home Address (Optional)
            </div>
          </label>
          <input
            type="text"
            {...register('address')}
            placeholder="e.g. 123 Tech Boulevard, Apartment 4B"
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
        </div>

        {/* Emergency Contact */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-305">
            <div className="flex items-center gap-1">
              <LifeBuoy size={12} /> Emergency Contact details (Optional)
            </div>
          </label>
          <input
            type="text"
            {...register('emergencyContact')}
            placeholder="e.g. Spouse: Mary Jane (+1555888999)"
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3.5 pt-6 border-t border-slate-100 dark:border-slate-700/50">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
          className="flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft size={16} /> Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          className="cursor-pointer"
        >
          {isEdit ? 'Save Profile' : 'Onboard Employee'}
        </Button>
      </div>

    </form>
  );
};

export default EmployeeForm;
