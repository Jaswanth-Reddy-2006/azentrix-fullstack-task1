import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, Check } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please provide a valid email';
    }
    if (!password) tempErrors.password = 'Password is required';
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      await login(email.trim(), password);
      showToast('Logged in successfully! Welcome back.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please verify credentials.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const marketingBullets = [
    'Secure 256-bit token encryption keys',
    'Real-time cashflow dashboard calculations',
    'Category budgeting warnings & insights',
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Back button link */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-20 flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to home
      </Link>

      {/* Left marketing panel (Hidden on small mobile) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 text-white p-12 lg:p-20 flex-col justify-between relative overflow-hidden">
        {/* Decorative blur balls */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] aspect-square rounded-full bg-primary-indigo/25 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] aspect-square rounded-full bg-accent-cyan/15 blur-3xl" />

        <Link to="/" className="flex items-center gap-3 z-10">
          <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-tr from-primary-blue to-primary-indigo flex items-center justify-center text-white font-bold text-sm">
            B
          </div>
          <span className="text-base font-bold tracking-tight">BudgetFlow</span>
        </Link>

        <div className="space-y-6 z-10 max-w-md">
          <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Take Control of Your Spending Behaviors
          </h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Protect your session, sync historical charts across devices, and utilize automated saving rates configurations.
          </p>

          <ul className="space-y-3.5 pt-4 text-xs font-medium text-slate-300">
            {marketingBullets.map((bullet) => (
              <li key={bullet} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-accent-emerald shrink-0">
                  <Check className="w-3 h-3 text-accent-emerald" />
                </div>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="z-10 flex items-center gap-3 text-[10px] text-slate-500">
          <span>&copy; {new Date().getFullYear()} BudgetFlow Inc.</span>
          <span>&bull;</span>
          <a href="#" className="hover:underline">Security Protocols</a>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 lg:p-20 relative">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Card variant="glass" padding="lg" hoverable={false} className="bg-white border-slate-100 shadow-2xl rounded-3xl">
            <div className="space-y-2 mb-8 text-center sm:text-left">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">Sign In</h3>
              <p className="text-slate-400 text-xs mt-1">Enter your registered email below to open your ledger.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                      errors.email ? 'border-red-300 focus:border-red-400' : ''
                    }`}
                  />
                </div>
                {errors.email && <p className="text-[10px] text-expense-red font-medium">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-[10px] text-primary-indigo font-semibold hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-11 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                      errors.password ? 'border-red-300 focus:border-red-400' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-[10px] text-expense-red font-medium">{errors.password}</p>}
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-md border-slate-200 text-primary-indigo focus:ring-primary-indigo cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-slate-500">Remember my session</span>
                </label>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="w-full mt-4"
              >
                Sign In
              </Button>
            </form>

            {/* Footer switcher */}
            <div className="mt-8 text-center text-xs font-medium text-slate-500 border-t border-slate-100 pt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-indigo font-bold hover:underline">
                Register free
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
export default Login;
