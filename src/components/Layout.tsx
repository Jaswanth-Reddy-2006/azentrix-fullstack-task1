import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  Settings as SettingsIcon,
  Menu,
  X,
  Search,
  ChevronDown,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBudget } from '../context/BudgetContext';
import { useBudgetCalculations } from '../hooks/useBudgetCalculations';

interface LayoutProps {
  children: React.ReactNode;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  selectedMonth,
  setSelectedMonth,
  searchQuery,
  setSearchQuery,
}) => {
  const { user, logout } = useAuth();
  const { preferences, transactions } = useBudget();
  const calcs = useBudgetCalculations(selectedMonth);

  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Derive active tab from path (e.g. '/dashboard' -> 'dashboard')
  const activeTab = React.useMemo(() => {
    const path = location.pathname.substring(1);
    if (!path) return 'dashboard';
    return path;
  }, [location.pathname]);

  // Generate unique list of months in format 'YYYY-MM' from transactions
  const availableMonths = React.useMemo(() => {
    const monthsSet = new Set<string>();
    
    // Always include current month
    const now = new Date();
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    monthsSet.add(currentMonthStr);
    
    transactions.forEach((t) => {
      monthsSet.add(t.date.substring(0, 7));
    });
    
    return Array.from(monthsSet).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'transactions', label: 'Transactions', icon: <Receipt className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-5 h-5" /> },
  ];

  const formatMonthName = (mStr: string) => {
    const [year, month] = mStr.split('-');
    const dateObj = new Date(Number(year), Number(month) - 1, 1);
    return dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const handleNavClick = (tabId: string) => {
    navigate(`/${tabId}`);
    setIsMobileMenuOpen(false);
  };

  const handleLogoutClick = async () => {
    await logout();
    navigate('/login');
  };

  // Profile Avatar Initials
  const userInitials = user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'US';

  return (
    <div className="min-h-screen bg-brand-bg flex">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-100 h-screen fixed top-0 left-0 z-20">
        {/* Brand Title */}
        <Link to="/dashboard" className="flex items-center gap-3 px-6 h-20 border-b border-slate-50 cursor-pointer">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-blue to-primary-indigo flex items-center justify-center text-white font-bold shadow-md shadow-primary-blue/20">
            B
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 tracking-tight leading-none">BudgetFlow</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1">Smart Wealth Manager</p>
          </div>
        </Link>

        {/* Sidebar Nav */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50/70 text-primary-indigo font-semibold shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/70'
                }`}
              >
                <span className={isActive ? 'text-primary-indigo' : 'text-slate-400'}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Mini Profile & Logout */}
        <div className="p-4 border-t border-slate-50 space-y-2">
          <Link to="/profile" className="flex items-center gap-3 p-2 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl object-cover border border-slate-100" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-indigo to-accent-cyan flex items-center justify-center text-white font-bold shadow-sm">
                {userInitials}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-700 leading-tight truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5">SaaS Member</p>
            </div>
          </Link>
          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50/60 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Account</span>
          </button>
        </div>
      </aside>

      {/* 2. Mobile Drawer Navigation */}
      <div className={`fixed inset-0 z-40 lg:hidden ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        
        {/* Drawer content */}
        <div className="fixed top-0 left-0 bottom-0 flex flex-col w-72 bg-white shadow-2xl z-50">
          <div className="flex items-center justify-between px-6 h-20 border-b border-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-blue to-primary-indigo flex items-center justify-center text-white font-bold">
                B
              </div>
              <h1 className="text-lg font-bold text-slate-800">BudgetFlow</h1>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50/70 text-primary-indigo font-semibold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/70'
                  }`}
                >
                  <span className={isActive ? 'text-primary-indigo' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-50 space-y-2">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50/50">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl object-cover border border-slate-100" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-indigo to-accent-cyan flex items-center justify-center text-white font-bold shadow-sm">
                  {userInitials}
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-slate-700">{user?.name}</p>
                <p className="text-[10px] text-slate-400">SaaS Member</p>
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Area Wrapper */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 bg-brand-bg/85 backdrop-blur-md border-b border-slate-100/50 h-20 z-10 px-4 sm:px-6 md:px-8 flex items-center justify-between gap-4">
          {/* Hamburger button for Mobile */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 -ml-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100/50 lg:hidden cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search bar on desktop */}
          <div className="flex-1 max-w-md hidden sm:block relative">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search title, category, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/70 border border-slate-200/80 rounded-2xl py-2 pl-9 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all shadow-xs"
            />
          </div>

          {/* Mobile active tab heading */}
          <div className="sm:hidden text-sm font-semibold text-slate-700">
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </div>

          {/* Right Header: Month Selector & Avatar */}
          <div className="flex items-center gap-3">
            {/* Month Summary Selector */}
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none bg-white border border-slate-200/85 hover:border-slate-300 rounded-xl py-1.5 pl-3.5 pr-8 text-xs font-semibold text-slate-700 cursor-pointer shadow-xs focus:outline-none"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthName(m)}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-2.5 flex items-center pointer-events-none text-slate-400">
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Quick Month Metrics */}
            <div className="hidden md:flex flex-col text-right pr-2">
              <span className="text-[10px] text-slate-400 font-medium">Balance</span>
              <span className={`text-xs font-bold ${calcs.netBalance >= 0 ? 'text-accent-emerald' : 'text-expense-red'}`}>
                {preferences.currency}
                {calcs.netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Quick Avatar */}
            <Link to="/profile" className="cursor-pointer">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8.5 h-8.5 rounded-xl object-cover border border-slate-100 shadow-xs" />
              ) : (
                <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-primary-indigo to-accent-cyan flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  {userInitials}
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Global Search for Mobile */}
        <div className="sm:hidden px-4 pb-3 -mt-1 bg-brand-bg">
          <div className="relative">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search title, category, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-2 pl-9 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none shadow-xs"
            />
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 pb-10">
          {children}
        </main>
      </div>
    </div>
  );
};
export default Layout;
