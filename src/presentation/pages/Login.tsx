import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../application/store/authStore';
import { useToastStore } from '../../application/store/toastStore';
import { loginSchema, type LoginInput } from '../../application/validation/auth.validation';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const Login: React.FC = () => {
  const { login } = useAuthStore();
  const { showToast } = useToastStore();
  const navigate = useNavigate();
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const res = await login(data.email, data.password);
      
      if (res && res.requireTwoFactor) {
        showToast('Two-factor authentication is required for this account.', 'info');
        navigate('/two-factor');
      } else {
        showToast('Logged in successfully! Welcome to BudgetFlow.', 'success');
        navigate('/dashboard');
      }
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please check your credentials.', 'error');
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
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" /> Welcome Back
          </h3>
          <p className="text-slate-400 text-xs mt-1">Enter your details to open your secure ledger.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Address */}
          <Input
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            error={errors.email?.message}
            leftIcon={<Mail className="w-4 h-4" />}
            {...register('email')}
          />

          {/* Password */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <Link
                to="/forgot-password"
                className="text-[10px] text-blue-600 font-semibold hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••••••"
              error={errors.password?.message}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer flex items-center"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('password')}
            />
          </div>

          {/* Remember session checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="w-4 h-4 rounded-md border-slate-200 text-blue-600 focus:ring-blue-500 cursor-pointer"
                {...register('rememberMe')}
              />
              <span className="text-[11px] font-semibold text-slate-500">Remember my session</span>
            </label>
          </div>

          {/* Login Trigger */}
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="w-full mt-4"
          >
            Sign In
          </Button>

        </form>

        <div className="mt-8 text-center text-xs font-medium text-slate-500 border-t border-slate-100 pt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 font-bold hover:underline">
            Register free
          </Link>
        </div>
      </Card>
    </motion.div>
  );
};
export default Login;
