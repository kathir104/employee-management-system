import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Building, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  BarChart3,
  ShieldCheck,
  User
} from 'lucide-react';

const Sidebar = ({ 
  isMobileOpen, 
  setIsMobileOpen, 
  isCollapsed, 
  setIsCollapsed 
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Define role-specific navigation menu items
  const getMenuItems = () => {
    if (!user) return [];
    
    switch (user.role) {
      case 'Admin':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Employees', path: '/admin/employees', icon: Users },
          { name: 'Departments', path: '/admin/departments', icon: Building },
          { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
          { name: 'Settings', path: '/admin/settings', icon: Settings }
        ];
      case 'Manager':
        return [
          { name: 'Dashboard', path: '/manager/dashboard', icon: LayoutDashboard },
          { name: 'My Team', path: '/manager/employees', icon: Users } // Maps team grid
        ];
      case 'Employee':
      default:
        return [
          { name: 'Dashboard', path: '/employee/dashboard', icon: LayoutDashboard },
          { name: 'My Profile', path: '/employee/profile', icon: User }
        ];
    }
  };

  const menuItems = getMenuItems();

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  const sidebarWidth = isCollapsed ? 'w-20' : 'w-64';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside 
        className={`fixed md:sticky top-0 left-0 z-40 h-screen bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-all duration-300
          ${sidebarWidth} 
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Brand Logo Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="min-w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-extrabold text-white text-lg">
              E
            </div>
            {!isCollapsed && (
              <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                EmpSphere
              </span>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Dynamic menu by Role */}
        <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setIsMobileOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-200 group relative
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'}
              `}
            >
              <item.icon size={20} className="min-w-5 shrink-0" />
              {!isCollapsed && <span className="text-sm">{item.name}</span>}
              
              {/* Hover Tooltip when collapsed */}
              {isCollapsed && (
                <span className="absolute left-20 bg-slate-900 border border-slate-800 text-slate-100 text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50">
                  {item.name}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Identity Details Footer */}
        {!isCollapsed && user && (
          <div className="px-5 py-3.5 bg-slate-950/30 border-t border-slate-850 flex flex-col">
            <span className="text-xs text-slate-400 font-medium">Logged in as</span>
            <span className="text-sm font-bold text-slate-200 mt-0.5 truncate">{user.name}</span>
            <span className="text-[10px] font-bold tracking-wider text-blue-400 uppercase mt-0.5">{user.role}</span>
          </div>
        )}

        {/* Logout Trigger */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl font-medium transition-all duration-200 group relative cursor-pointer"
          >
            <LogOut size={20} className="min-w-5 shrink-0" />
            {!isCollapsed && <span className="text-sm">Logout</span>}
            
            {isCollapsed && (
              <span className="absolute left-20 bg-slate-900 border border-slate-800 text-red-400 text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
