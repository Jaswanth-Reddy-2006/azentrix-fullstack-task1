import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Key, ArrowLeft, Eye, EyeOff, Info } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useToast } from '../components/Toast';
import api from '../services/api';

export const ForgotPassword: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Wizard Step: 1 = Enter Email, 2 = Enter Token & New Password
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [visualTokenCode, setVisualTokenCode] = useState(''); // Displays code directly on screen for testing

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validate Step 1
  const validateStep1 = () => {
    const tempErrors: Record<string, string> = {};
    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please provide a valid email format';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Validate Step 2
  const validateStep2 = () => {
    const tempErrors: Record<string, string> = {};
    if (!resetToken.trim()) tempErrors.resetToken = 'Verification token is required';
    
    if (!password) {
      tempErrors.password = 'New password is required';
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

  const handleRequestToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) return;

    setIsLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      if (res.data && res.data.success) {
        showToast('Password reset code generated!', 'success');
        // Visual token returned in mockup body
        setVisualTokenCode(res.data.resetToken || '');
        setStep(2);
        setErrors({});
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to request password reset code', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: email.trim(),
        token: resetToken.trim(),
        password,
        confirmPassword,
      });

      if (res.data && res.data.success) {
        showToast('Password reset successful! Please login with your new credentials.', 'success');
        navigate('/login');
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Password reset failed. Check your token.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans relative">
      {/* Back button */}
      <Link
        to="/login"
        className="absolute top-6 left-6 flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Login
      </Link>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <Card variant="glass" padding="lg" hoverable={false} className="bg-white border-slate-100 shadow-2xl rounded-3xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-primary-indigo mx-auto mb-4">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">Recover Password</h3>
            <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
              {step === 1
                ? 'Enter your registered email address below, and we will generate a verification code.'
                : 'Enter the verification code and set your new password.'}
            </p>
          </div>

          {step === 1 ? (
            /* STEP 1: REQUEST CODE */
            <form onSubmit={handleRequestToken} className="space-y-5">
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

              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="w-full"
              >
                Send Verification Code
              </Button>
            </form>
          ) : (
            /* STEP 2: RESET PASSWORD */
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              {/* Visual token alert box for out-of-the-box local developer demo */}
              {visualTokenCode && (
                <div className="flex gap-2.5 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs font-medium text-primary-indigo items-start leading-relaxed">
                  <Info className="w-4 h-4 text-primary-indigo mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800">Verification Code Generated: </span>
                    <span className="font-mono text-sm tracking-wider bg-white border border-indigo-100 px-2 py-0.5 rounded-lg select-all ml-1 font-bold">{visualTokenCode}</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      We have displayed this code directly on screen for testing.
                    </p>
                  </div>
                </div>
              )}

              {/* Code/Token */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verification Code</label>
                <input
                  type="text"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="e.g. 123456"
                  className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                    errors.resetToken ? 'border-red-300 focus:border-red-400' : ''
                  }`}
                />
                {errors.resetToken && <p className="text-[10px] text-expense-red font-medium">{errors.resetToken}</p>}
              </div>

              {/* New Password */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 pr-11 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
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
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                    errors.confirmPassword ? 'border-red-300 focus:border-red-400' : ''
                  }`}
                />
                {errors.confirmPassword && (
                  <p className="text-[10px] text-expense-red font-medium">{errors.confirmPassword}</p>
                )}
              </div>

              <div className="flex gap-3 pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isLoading}
                  className="flex-1"
                >
                  Reset Password
                </Button>
              </div>
            </form>
          )}
        </Card>
      </motion.div>
    </div>
  );
};
export default ForgotPassword;
