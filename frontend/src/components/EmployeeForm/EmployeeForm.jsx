import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Upload, X, ArrowLeft } from 'lucide-react';
import Button from '../Button/Button';
import { DEPARTMENTS, STATUS_OPTIONS } from '../../constants';

// Yup Validation Schema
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
    .oneOf(DEPARTMENTS, 'Invalid department'),
  designation: yup.string()
    .required('Designation is required')
    .min(2, 'Designation must be at least 2 characters'),
  joiningDate: yup.string()
    .required('Joining date is required'),
  status: yup.string()
    .required('Status is required')
    .oneOf(STATUS_OPTIONS, 'Invalid status')
});

const EmployeeForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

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
      status: 'Active'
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
      
      // Parse ISO string to YYYY-MM-DD for date input
      if (initialData.joiningDate) {
        const formattedDate = new Date(initialData.joiningDate).toISOString().split('T')[0];
        setValue('joiningDate', formattedDate);
      }
      
      setValue('status', initialData.status || 'Active');
      
      if (initialData.avatar) {
        setAvatarPreview(initialData.avatar);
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
    // Clear the input value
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
    
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar Upload Box */}
        <div className="lg:col-span-1 flex flex-col items-center p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Profile Photo</span>
          
          <div className="relative w-36 h-36 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center group shadow-xs">
            {avatarPreview ? (
              <img 
                src={avatarPreview} 
                alt="Profile Preview" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <Upload size={32} className="text-slate-400 dark:text-slate-500" />
            )}
            
            <label 
              htmlFor="avatar-input" 
              className="absolute inset-0 bg-black/40 text-white text-xs font-semibold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
            >
              Change Photo
            </label>
          </div>

          <input
            id="avatar-input"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />

          <span className="text-[11px] text-slate-400 mt-3 text-center">
            Upload JPEG, PNG or WebP. Max 5MB.
          </span>

          {avatarPreview && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              className="mt-4 flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
            >
              <X size={14} /> Remove Photo
            </button>
          )}
        </div>

        {/* Right Column: Form Inputs Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Jane Doe"
                {...register('fullName')}
                className={`px-4 py-2 border rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all
                  ${errors.fullName ? 'border-red-500 focus:ring-red-400' : 'border-slate-200 dark:border-slate-700'}`}
              />
              {errors.fullName && (
                <span className="text-xs text-red-500 font-medium mt-0.5">{errors.fullName.message}</span>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="e.g. jane.doe@company.com"
                {...register('email')}
                className={`px-4 py-2 border rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all
                  ${errors.email ? 'border-red-500 focus:ring-red-400' : 'border-slate-200 dark:border-slate-700'}`}
              />
              {errors.email && (
                <span className="text-xs text-red-500 font-medium mt-0.5">{errors.email.message}</span>
              )}
            </div>

            {/* Mobile */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. +1234567890"
                {...register('mobile')}
                className={`px-4 py-2 border rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all
                  ${errors.mobile ? 'border-red-500 focus:ring-red-400' : 'border-slate-200 dark:border-slate-700'}`}
              />
              {errors.mobile && (
                <span className="text-xs text-red-500 font-medium mt-0.5">{errors.mobile.message}</span>
              )}
            </div>

            {/* Department */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                {...register('department')}
                className={`px-3.5 py-2 border rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer transition-all
                  ${errors.department ? 'border-red-500 focus:ring-red-400' : 'border-slate-200 dark:border-slate-700'}`}
              >
                <option value="">-- Select Department --</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.department && (
                <span className="text-xs text-red-500 font-medium mt-0.5">{errors.department.message}</span>
              )}
            </div>

            {/* Designation */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Designation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Engineering Manager"
                {...register('designation')}
                className={`px-4 py-2 border rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all
                  ${errors.designation ? 'border-red-500 focus:ring-red-400' : 'border-slate-200 dark:border-slate-700'}`}
              />
              {errors.designation && (
                <span className="text-xs text-red-500 font-medium mt-0.5">{errors.designation.message}</span>
              )}
            </div>

            {/* Joining Date */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Joining Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                {...register('joiningDate')}
                className={`px-4 py-2 border rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all
                  ${errors.joiningDate ? 'border-red-500 focus:ring-red-400' : 'border-slate-200 dark:border-slate-700'}`}
              />
              {errors.joiningDate && (
                <span className="text-xs text-red-500 font-medium mt-0.5">{errors.joiningDate.message}</span>
              )}
            </div>

            {/* Status */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                {...register('status')}
                className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer transition-all"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

          </div>
        </div>

      </div>

      {/* Action Footer Buttons */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-700/50">
        <Button
          onClick={onCancel}
          variant="secondary"
          className="cursor-pointer"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          loading={loading}
          variant="primary"
          className="cursor-pointer"
        >
          {initialData ? 'Save Changes' : 'Create Employee'}
        </Button>
      </div>
    </form>
  );
};

export default EmployeeForm;
