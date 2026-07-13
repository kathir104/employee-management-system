import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader/Loader';
import { toast } from 'react-toastify';

const RoleGuard = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Show a warn toast
    toast.warning(`Access Denied: Role '${user.role}' is not authorized to access this section.`);
    
    // Redirect to respective role's default dashboard
    switch (user.role) {
      case 'Admin':
        return <Navigate to="/admin/dashboard" replace />;
      case 'Manager':
        return <Navigate to="/manager/dashboard" replace />;
      case 'Employee':
      default:
        return <Navigate to="/employee/dashboard" replace />;
    }
  }

  return children;
};

export default RoleGuard;
