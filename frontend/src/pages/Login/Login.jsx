import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ShieldAlert } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      redirectByRole(user.role);
    }
  }, [isAuthenticated, user]);

  const redirectByRole = (role) => {
    switch (role) {
      case 'Admin':
        navigate('/admin/dashboard');
        break;
      case 'Manager':
        navigate('/manager/dashboard');
        break;
      case 'Employee':
      default:
        navigate('/employee/dashboard');
        break;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      toast.error('Please enter both your email address and password.');
      return;
    }

    setSubmitLoading(true);
    try {
      const loggedUser = await login(email.trim().toLowerCase(), password);
      
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      }
      
      toast.success(`Success! Logged in as ${loggedUser.name}`);
      redirectByRole(loggedUser.role);
    } catch (error) {
      toast.error(error.message || 'Login failed. Please verify credentials.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 transition-colors duration-200">
      <div className="max-w-4xl w-full bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-100 dark:border-slate-700/50">
        
        {/* Left Column: Form Section */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-xl mb-4 shadow-md shadow-blue-500/20">
              E
            </div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">HR Space Login</h2>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Sign in to manage employee directories.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@empsphere.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                Remember Me
              </label>
              <button
                type="button"
                onClick={() => toast.info('Password recovery is handled by IT Administrators.')}
                className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={submitLoading}
              className="w-full py-2.5 rounded-xl cursor-pointer shadow-xs"
            >
              Sign In
            </Button>
          </form>

          <div className="text-center mt-5 text-xs text-slate-500 dark:text-slate-450">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              Sign Up here
            </button>
          </div>

          {/* Quick Info Credentials Box */}
          <div className="mt-6 p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30">
            <div className="flex items-start gap-3">
              <ShieldAlert size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                <p className="font-bold">Role-Based Demo Logins (Password: same as username):</p>
                <p>🔑 Admin: <span className="font-mono bg-blue-100/50 dark:bg-blue-900/50 px-1 py-0.5 rounded">admin@empsphere.com</span> / <span className="font-mono">admin123</span></p>
                <p>🔑 Manager: <span className="font-mono bg-blue-100/50 dark:bg-blue-900/50 px-1 py-0.5 rounded">manager@empsphere.com</span> / <span className="font-mono">manager123</span></p>
                <p>🔑 Employee: <span className="font-mono bg-blue-100/50 dark:bg-blue-900/50 px-1 py-0.5 rounded">employee@empsphere.com</span> / <span className="font-mono">employee123</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Graphic Section */}
        <div className="hidden md:flex flex-col items-center justify-center p-12 bg-slate-900 text-white relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="relative text-center max-w-sm space-y-4">
            <div className="inline-flex p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 mb-2">
              <span className="text-3xl">🛡️</span>
            </div>
            <h3 className="text-2xl font-black tracking-tight text-white">EmpSphere HRMS</h3>
            <p className="text-sm text-slate-400">
              Enterprise Role-Based Access Control panels for administrators, department managers, and employee workspaces.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
