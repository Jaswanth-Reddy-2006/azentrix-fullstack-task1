import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ShieldCheck, Key } from 'lucide-react';
import { useAuthStore } from '../../application/store/authStore';
import { useToastStore } from '../../application/store/toastStore';
import { twoFactorSchema, type TwoFactorInput } from '../../application/validation/auth.validation';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const TwoFactor: React.FC = () => {
  const { twoFactorToken, verifyTwoFactor } = useAuthStore();
  const { showToast } = useToastStore();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TwoFactorInput>({
    resolver: zodResolver(twoFactorSchema),
    defaultValues: { code: '' },
  });

  // Guard: redirect to login if no active 2FA token sequence is in memory
  if (!twoFactorToken) {
    return <Navigate to="/login" replace />;
  }

  const onSubmit = async (data: TwoFactorInput) => {
    setIsLoading(true);
    try {
      await verifyTwoFactor(data.code, twoFactorToken);
      showToast('Two-factor verification successful! Welcoming session.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Invalid verification code.', 'error');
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
        <div className="space-y-2 mb-8 text-center sm:text-left">
          <h3 className="text-xl font-bold text-slate-800 tracking-tight flex items-center justify-center sm:justify-start gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600 animate-pulse" /> Two-Factor Login
          </h3>
          <p className="text-slate-400 text-xs mt-1">
            Open your authenticator app and enter the 6-digit verification code.
          </p>
        </div>

        {/* Mock verification code helper alert for developer environments */}
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl mb-6 text-xs text-blue-600 font-semibold space-y-1 block">
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
            Developer Helper Code:
          </span>
          <span className="leading-relaxed">
            During local testing, check your backend CLI log output for the generated OTP code.
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Security Code"
            type="text"
            maxLength={6}
            placeholder="123456"
            error={errors.code?.message}
            leftIcon={<Key className="w-4 h-4" />}
            {...register('code')}
          />

          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="w-full mt-4"
          >
            Verify and Log In
          </Button>
        </form>
      </Card>
    </motion.div>
  );
};
export default TwoFactor;
