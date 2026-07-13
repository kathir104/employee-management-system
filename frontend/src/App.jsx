import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Guards & Layouts
import RoleGuard from './routes/RoleGuard';
import DashboardLayout from './layouts/DashboardLayout';
import Loader from './components/Loader/Loader';
import Card from './components/Card/Card';

// Pages
import Login from './pages/Login/Login';
import Signup from './pages/Signup/Signup';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import Employees from './pages/admin/Employees';
import AddEmployee from './pages/admin/AddEmployee';
import EditEmployee from './pages/admin/EditEmployee';
import ViewEmployee from './pages/admin/ViewEmployee';
import Departments from './pages/admin/Departments';
import Reports from './pages/admin/Reports';

// Manager Pages
import ManagerDashboard from './pages/manager/Dashboard';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';

// Root Redirect Router
const RootRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <Loader fullPage={true} size="lg" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to correct dashboard based on role
  switch (user.role) {
    case 'Admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'Manager':
      return <Navigate to="/manager/dashboard" replace />;
    case 'Employee':
    default:
      return <Navigate to="/employee/dashboard" replace />;
  }
};

// 404 Component
const NotFound = () => {
  const { user } = useAuth();
  const getHomePath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'Admin': return '/admin/dashboard';
      case 'Manager': return '/manager/dashboard';
      default: return '/employee/dashboard';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50">
      <span className="text-6xl mb-4">🔍</span>
      <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">404 - Page Not Found</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-sm mx-auto">
        The page you are looking for does not exist or has been relocated by administrators.
      </p>
      <a
        href={getHomePath()}
        className="mt-6 inline-flex px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
      >
        Go back Home
      </a>
    </div>
  );
};

// Under Construction Settings Component
const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Workspace Settings</h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Configure portal credentials and profile assets.</p>
      </div>
      <Card title="System Settings">
        <div className="text-center py-12 space-y-4">
          <span className="text-4xl">⚙️</span>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Settings Under Construction</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            System configuration controls and permission models are currently being initialized for security reviews.
          </p>
        </div>
      </Card>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Access Login Route */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Root Path Selector */}
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Dedicated Secured Routes */}
            <Route 
              path="/admin" 
              element={
                <RoleGuard allowedRoles={['Admin']}>
                  <DashboardLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="employees" element={<Employees />} />
              <Route path="employees/add" element={<AddEmployee />} />
              <Route path="employees/edit/:id" element={<EditEmployee />} />
              <Route path="employees/view/:id" element={<ViewEmployee />} />
              <Route path="departments" element={<Departments />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Manager Dedicated Secured Routes */}
            <Route 
              path="/manager" 
              element={
                <RoleGuard allowedRoles={['Manager']}>
                  <DashboardLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="/manager/dashboard" replace />} />
              <Route path="dashboard" element={<ManagerDashboard />} />
              {/* Reuse Admin Employees components with Manager dropdown locks */}
              <Route path="employees" element={<Employees />} />
              <Route path="employees/add" element={<AddEmployee />} />
              <Route path="employees/edit/:id" element={<EditEmployee />} />
              <Route path="employees/view/:id" element={<ViewEmployee />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Employee Dedicated Workspace Routes */}
            <Route 
              path="/employee" 
              element={
                <RoleGuard allowedRoles={['Employee']}>
                  <DashboardLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="/employee/dashboard" replace />} />
              <Route path="dashboard" element={<EmployeeDashboard />} />
              <Route path="profile" element={<EmployeeDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Global Fallback Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
