import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, CheckCircle, ShieldAlert } from 'lucide-react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button/Button';

const Signup = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const { isAuthenticated, user, login } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'Admin') navigate('/admin/dashboard');
      else if (user.role === 'Manager') navigate('/manager/dashboard');
      else navigate('/employee/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !mobile.trim() || !password.trim()) {
      toast.error('All registration fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match. Please verify passwords.');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return;
    }

    setSubmitLoading(true);
    try {
      const response = await axios.post('/api/auth/signup', {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        password: password.trim()
      });

      if (response.data.success) {
        toast.success('Registration successful! Logging you in...');
        
        // Log in to retrieve credentials
        await login(email.trim().toLowerCase(), password.trim());
        navigate('/employee/dashboard');
      }
    } catch (error) {
      const msg = error.response?.data?.errors?.[0] || error.response?.data?.message || 'Registration failed.';
      toast.error(msg);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 transition-colors duration-200">
      <div className="max-w-4xl w-full bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-100 dark:border-slate-700/50">
        
        {/* Left Column: Form Section */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-xl mb-4 shadow-md shadow-blue-500/20">
              E
            </div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Create Workspace</h2>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Register your employee account to log in.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-350">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-350">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john.doe@empsphere.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            {/* Mobile */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-350">Mobile Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+1 (555) 019-2834"
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-350">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 char"
                    className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-350">Confirm Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100 transition-all"
                    required
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={submitLoading}
              className="w-full py-2.5 rounded-xl cursor-pointer shadow-xs mt-2"
            >
              Sign Up
            </Button>
          </form>

          {/* Redirect to Sign In */}
          <div className="text-center mt-5">
            <p className="text-xs text-slate-500 dark:text-slate-450">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                Sign In here
              </button>
            </p>
          </div>
        </div>

        {/* Right Column: Graphic Section */}
        <div className="hidden md:flex flex-col items-center justify-center p-12 bg-slate-900 text-white relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="relative text-center max-w-sm space-y-4">
            <div className="inline-flex p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 mb-2">
              <span className="text-3xl">🚀</span>
            </div>
            <h3 className="text-2xl font-black tracking-tight text-white">Join EmpSphere</h3>
            <p className="text-sm text-slate-400">
              Instantly create your employee profile. You will be assigned to a default workspace where you can manage your personal cards and see teammates.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Signup;
