import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  const marketingBullets = [
    'Secure 256-bit Token Keys',
    'Real-time Cashflow Calculations',
    'AI-driven Personal Insights',
    'Multi-device Session Syncing',
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans relative">
      {/* Home Redirect */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-20 flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to home
      </Link>

      {/* Brand Panel (Hidden on small viewports) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 text-white p-12 lg:p-20 flex-col justify-between relative overflow-hidden">
        {/* Glow ball blur aesthetics */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] aspect-square rounded-full bg-blue-600/25 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] aspect-square rounded-full bg-indigo-600/15 blur-3xl" />

        <Link to="/" className="flex items-center gap-3 z-10">
          <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            B
          </div>
          <span className="text-base font-bold tracking-tight">BudgetFlow</span>
        </Link>

        <div className="space-y-6 z-10 max-w-md">
          <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Take Control of Your Spending Behaviors
          </h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Verify transactions, scan invoices, configure savings targets, and review AI audit reports with complete privacy.
          </p>

          <ul className="space-y-3.5 pt-4 text-xs font-medium text-slate-300">
            {marketingBullets.map((bullet) => (
              <li key={bullet} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-emerald-400 shrink-0">
                  <Check className="w-3 h-3 text-emerald-400" />
                </div>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="z-10 flex items-center gap-3 text-[10px] text-slate-500">
          <span>&copy; {new Date().getFullYear()} BudgetFlow Inc.</span>
          <span>&bull;</span>
          <a href="#" className="hover:underline">Privacy Policy</a>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 lg:p-20">
        <Outlet />
      </div>
    </div>
  );
};
export default AuthLayout;
