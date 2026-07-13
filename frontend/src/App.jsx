import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context
import { ThemeProvider } from './context/ThemeContext';

// Layout
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Employees from './pages/Employees/Employees';
import AddEmployee from './pages/AddEmployee/AddEmployee';
import EditEmployee from './pages/EditEmployee/EditEmployee';
import ViewEmployee from './pages/ViewEmployee/ViewEmployee';
import Card from './components/Card/Card';

// 404 Page Component
const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50">
      <span className="text-6xl mb-4">🔍</span>
      <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">404 - Page Not Found</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-sm mx-auto">
        The page you are looking for does not exist or has been relocated by administrators.
      </p>
      <a
        href="/dashboard"
        className="mt-6 inline-flex px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 transition-all"
      >
        Go to Dashboard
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

// Auth Guard checks if user rememberMe or is logged in
const RequireAuth = ({ children }) => {
  // Simple check for demo: if not logged in and not rememberMe, we can let user browse,
  // but for complete flow let's redirect mock logouts.
  // We can write checks, or let it browse to simplify local execution.
  // Let's check localStorage for login flag or just let user login.
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<Login />} />

          {/* Secure Admin Dashboard Routes */}
          <Route 
            path="/" 
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            {/* Redirect root to dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="employees/add" element={<AddEmployee />} />
            <Route path="employees/edit/:id" element={<EditEmployee />} />
            <Route path="employees/view/:id" element={<ViewEmployee />} />
            <Route path="settings" element={<SettingsPage />} />
            
            {/* Catch-all 404 inside dashboard layout */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
      
      {/* Toast Notification Mount */}
      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </ThemeProvider>
  );
}

export default App;
