import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../application/store/authStore';
import { Button } from '../components/Button';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-slate-100/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20">
              B
            </div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">BudgetFlow</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-500">
            <a href="#features" className="hover:text-slate-800 transition-colors">Features</a>
            <a href="#benefits" className="hover:text-slate-800 transition-colors">Benefits</a>
            <a href="#pricing" className="hover:text-slate-800 transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Dashboard
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Login
                </button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/register')}
                  className="shadow-md"
                >
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-xs border-b border-slate-800 pb-8 mb-8">
          <div className="flex items-center gap-3 text-white">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-sm">
              B
            </div>
            <span className="text-base font-bold tracking-tight">BudgetFlow</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact Support</a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500">
          <span>&copy; {new Date().getFullYear()} BudgetFlow Technologies Inc. All rights reserved.</span>
          <span>Security Certified Fintech Platform</span>
        </div>
      </footer>
    </div>
  );
};
export default PublicLayout;
