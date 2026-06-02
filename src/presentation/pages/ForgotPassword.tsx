import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, Lock, Key, Sparkles, CheckCircle } from 'lucide-react';
import { AuthRepository } from '../../infrastructure/repositories/auth.repository.impl';
import { useToastStore } from '../../application/store/toastStore';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from '../../application/validation/auth.validation';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

const authRepository = new AuthRepository();

export const ForgotPassword: React.FC = () => {
  const { showToast } = useToastStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [resetToken, setResetToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Form hooks
  const emailForm = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onEmailSubmit = async (data: ForgotPasswordInput) => {
    setIsLoading(true);
    try {
      const token = await authRepository.requestPasswordReset(data.email);
      setResetToken(token);
      showToast('Reset token generated successfully!', 'success');
      setStep(2);
    } catch (err: any) {
      showToast(err.message || 'Failed to request password reset.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const onResetSubmit = async (data: ResetPasswordInput) => {
    if (!resetToken) {
      showToast('Missing reset token. Please request a new one.', 'error');
      return;
    }
    setIsLoading(true);
    try {
      await authRepository.resetPassword(resetToken, data.password);
      showToast('Password changed successfully! You can now login.', 'success');
      navigate('/login');
    } catch (err: any) {
      showToast(err.message || 'Failed to reset password.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-md"
    >
      <Card variant="glass" padding="lg" className="bg-white border-slate-100 shadow-2xl rounded-3xl">
        {step === 1 ? (
          <>
            <div className="space-y-2 mb-8 text-center sm:text-left">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight flex items-center justify-center sm:justify-start gap-2">
                <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" /> Reset Password
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Enter your registered email below to request a password recovery token.
              </p>
            </div>

            <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@company.com"
                error={emailForm.formState.errors.email?.message}
                leftIcon={<Mail className="w-4 h-4" />}
                {...emailForm.register('email')}
              />

              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="w-full mt-4"
              >
                Send Recovery Token
              </Button>
            </form>
          </>
        ) : (
          <>
            <div className="space-y-2 mb-8 text-center sm:text-left">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight flex items-center justify-center sm:justify-start gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" /> Token Generated
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                A password reset token was returned from the dev server. Enter your new password below.
              </p>
            </div>

            {/* Visual Token Alert for Dev environments */}
            {resetToken && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl mb-6 text-xs text-blue-600 font-semibold space-y-1.5 animate-pulse">
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                  Developer Mode Confirmation Token:
                </span>
                <span className="font-mono bg-white/70 px-2.5 py-1 rounded-md block border border-blue-100 select-all truncate">
                  {resetToken}
                </span>
              </div>
            )}

            <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
              {/* Token Input */}
              <Input
                label="Confirmation Token"
                type="text"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Enter reset token"
                leftIcon={<Key className="w-4 h-4" />}
                required
              />

              {/* New Password */}
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••••••"
                error={resetForm.formState.errors.password?.message}
                leftIcon={<Lock className="w-4 h-4" />}
                {...resetForm.register('password')}
              />

              {/* Confirm Password */}
              <Input
                label="Confirm New Password"
                type="password"
                placeholder="••••••••••••"
                error={resetForm.formState.errors.confirmPassword?.message}
                leftIcon={<Lock className="w-4 h-4" />}
                {...resetForm.register('confirmPassword')}
              />

              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="w-full mt-4"
              >
                Change Password
              </Button>
            </form>
          </>
        )}

        <div className="mt-8 text-center text-xs font-medium text-slate-500 border-t border-slate-100 pt-6">
          Remembered password?{' '}
          <Link to="/login" className="text-blue-600 font-bold hover:underline">
            Sign In
          </Link>
        </div>
      </Card>
    </motion.div>
  );
};
export default ForgotPassword;
