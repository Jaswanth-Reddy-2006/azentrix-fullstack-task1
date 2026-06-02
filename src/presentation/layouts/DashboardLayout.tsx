import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  FileText,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useAuthStore } from '../../application/store/authStore';

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
    { name: 'Transactions', path: '/transactions', icon: <ArrowLeftRight className="w-[18px] h-[18px]" /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart3 className="w-[18px] h-[18px]" /> },
    { name: 'Reports', path: '/reports', icon: <FileText className="w-[18px] h-[18px]" /> },
  ];

  const bottomMenuItems = [
    { name: 'Settings', path: '/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
    { name: 'Profile', path: '/profile', icon: <User className="w-[18px] h-[18px]" /> },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'US';

  return (
    <div className="min-h-screen bg-blue-50/30 text-slate-800 flex font-sans">
      {/* 1. Desktop Sidebar — FIXED position */}
      <aside className="hidden lg:flex lg:w-[260px] fixed inset-y-0 left-0 bg-gradient-to-b from-[#1a0033] via-[#0f001f] to-[#0a0014] text-slate-400 flex-col z-30">
        {/* Top section */}
        <div className="flex-1 flex flex-col p-5 overflow-y-auto">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 text-white mb-8 px-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center font-bold text-sm shadow-lg shadow-purple-500/20 group-hover:shadow-purple-500/40 transition-shadow">
              B
            </div>
            <span className="text-[15px] font-bold tracking-tight">BudgetFlow</span>
          </Link>

          {/* Label */}
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] px-3 mb-3">Main Menu</p>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600/20 to-violet-600/10 text-white border border-purple-500/20 shadow-sm'
                      : 'hover:bg-white/5 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span className={isActive ? 'text-purple-400' : 'text-slate-500'}>{item.icon}</span>
                  <span>{item.name}</span>
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400 pulse-dot" />}
                </Link>
              );
            })}
          </nav>

          {/* Bottom links */}
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] px-3 mb-3 mt-8">Account</p>
          <nav className="space-y-1">
            {bottomMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600/20 to-violet-600/10 text-white border border-purple-500/20 shadow-sm'
                      : 'hover:bg-white/5 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span className={isActive ? 'text-purple-400' : 'text-slate-500'}>{item.icon}</span>
                  <span>{item.name}</span>
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400 pulse-dot" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout — pinned to bottom */}
        <div className="border-t border-white/5 p-5 space-y-3">
          <div className="flex items-center gap-3 px-1">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-9 h-9 rounded-xl object-cover border border-purple-500/30"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-500/20">
                {userInitials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer border border-transparent hover:border-rose-500/10"
          >
            <LogOut className="w-[18px] h-[18px]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Content Wrapper — offset by sidebar width */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-[260px]">
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-purple-100/40 flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            {/* Mobile Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-purple-50 text-slate-500 cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                {menuItems.find((item) => item.path === location.pathname)?.name 
                  || bottomMenuItems.find((item) => item.path === location.pathname)?.name 
                  || 'Dashboard'}
              </h2>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button
              onClick={() => navigate('/notifications')}
              className="p-2.5 rounded-xl bg-purple-50/50 hover:bg-purple-100/50 border border-purple-100/50 text-slate-500 relative cursor-pointer transition-all"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-600 pulse-dot" />
            </button>

            {/* Profile icon redirect */}
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 cursor-pointer"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-xl object-cover border border-purple-100 shadow-sm"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-500/15">
                  {userInitials}
                </div>
              )}
            </button>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* 3. Mobile Navigation Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />

            {/* Menu Drawer */}
            <div className="relative w-72 bg-gradient-to-b from-[#1a0033] via-[#0f001f] to-[#0a0014] text-slate-400 flex flex-col h-full z-10">
              {/* Top section */}
              <div className="flex-1 p-5 overflow-y-auto">
                {/* Logo and close */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3 text-white">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center font-bold text-sm shadow-lg shadow-purple-500/20">
                      B
                    </div>
                    <span className="text-[15px] font-bold tracking-tight">BudgetFlow</span>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Mobile Links */}
                <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] px-3 mb-3">Main Menu</p>
                <nav className="space-y-1" onClick={() => setIsMobileMenuOpen(false)}>
                  {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.name}
                        to={item.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-600/20 to-violet-600/10 text-white border border-purple-500/20'
                            : 'hover:bg-white/5 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        <span className={isActive ? 'text-purple-400' : 'text-slate-500'}>{item.icon}</span>
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </nav>

                <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] px-3 mb-3 mt-6">Account</p>
                <nav className="space-y-1" onClick={() => setIsMobileMenuOpen(false)}>
                  {bottomMenuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.name}
                        to={item.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-600/20 to-violet-600/10 text-white border border-purple-500/20'
                            : 'hover:bg-white/5 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        <span className={isActive ? 'text-purple-400' : 'text-slate-500'}>{item.icon}</span>
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* User bottom metadata */}
              <div className="border-t border-white/5 p-5 space-y-3">
                <div className="flex items-center gap-3">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-9 h-9 rounded-xl object-cover border border-purple-500/30"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
                      {userInitials}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-[18px] h-[18px]" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default DashboardLayout;
