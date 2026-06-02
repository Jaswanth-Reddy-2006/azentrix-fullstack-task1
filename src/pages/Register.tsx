import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, User, ArrowLeft, Check } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!name.trim()) {
      tempErrors.name = 'Full name is required';
    } else if (name.trim().length < 3) {
      tempErrors.name = 'Name must be at least 3 characters';
    }

    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please provide a valid email format';
    }

    // Password requirements: Min 8 chars, 1 uppercase, 1 lowercase, 1 number
    if (!password) {
      tempErrors.password = 'Password is required';
    } else {
      if (password.length < 8) {
        tempErrors.password = 'Password must be at least 8 characters long';
      } else if (!/[A-Z]/.test(password)) {
        tempErrors.password = 'Include at least one uppercase letter';
      } else if (!/[a-z]/.test(password)) {
        tempErrors.password = 'Include at least one lowercase letter';
      } else if (!/[0-9]/.test(password)) {
        tempErrors.password = 'Include at least one number';
      }
    }

    if (!confirmPassword) {
      tempErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      await register(name.trim(), email.trim(), password, confirmPassword);
      showToast('Registration successful! Welcome to BudgetFlow.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Registration failed. Email might already exist.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const marketingBullets = [
    'Protect your transactions with secure authorization',
    'Real-time cashflow dashboard summaries',
    'AI budget limit alerts & recommendations',
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Back link */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-20 flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to home
      </Link>

      {/* Left panel (marketing) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 text-white p-12 lg:p-20 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-20%] w-[80%] aspect-square rounded-full bg-primary-blue/20 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[65%] aspect-square rounded-full bg-primary-indigo/20 blur-3xl" />

        <Link to="/" className="flex items-center gap-3 z-10">
          <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-tr from-primary-blue to-primary-indigo flex items-center justify-center text-white font-bold text-sm">
            B
          </div>
          <span className="text-base font-bold tracking-tight">BudgetFlow</span>
        </Link>

        <div className="space-y-6 z-10 max-w-md">
          <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Build Better Financial Habits Today
          </h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Create your protected SaaS account. Log income, monitor expenses, and visualize wealth growth across custom dates.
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
          <a href="#" className="hover:underline">Privacy & Security</a>
        </div>
      </div>

      {/* Right panel (form) */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 lg:p-20 relative">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Card variant="glass" padding="lg" hoverable={false} className="bg-white border-slate-100 shadow-2xl rounded-3xl">
            <div className="space-y-2 mb-6 text-center sm:text-left">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">Create Account</h3>
              <p className="text-slate-400 text-xs mt-1">Get started free in 30 seconds. No credit card required.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jaswanth Reddy"
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                      errors.name ? 'border-red-300 focus:border-red-400' : ''
                    }`}
                  />
                </div>
                {errors.name && <p className="text-[10px] text-expense-red font-medium">{errors.name}</p>}
              </div>

              {/* Email */}
              <div className="space-y-1">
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
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                      errors.email ? 'border-red-300 focus:border-red-400' : ''
                    }`}
                  />
                </div>
                {errors.email && <p className="text-[10px] text-expense-red font-medium">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-11 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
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

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-11 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                      errors.confirmPassword ? 'border-red-300 focus:border-red-400' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-[10px] text-expense-red font-medium">{errors.confirmPassword}</p>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="w-full mt-4"
              >
                Create Account
              </Button>
            </form>

            <div className="mt-8 text-center text-xs font-medium text-slate-500 border-t border-slate-100 pt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-indigo font-bold hover:underline">
                Sign In
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
export default Register;
