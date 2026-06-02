import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, Lock, User as UserIcon, Sparkles, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../application/store/authStore';
import { useToastStore } from '../../application/store/toastStore';
import { registerSchema, type RegisterInput } from '../../application/validation/auth.validation';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const Register: React.FC = () => {
  const { register: authRegister } = useAuthStore();
  const { showToast } = useToastStore();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      await authRegister(data.name, data.email, data.password);
      showToast('Registration successful! Welcome to BudgetFlow.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Registration failed. Please try again.', 'error');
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
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" /> Register Account
          </h3>
          <p className="text-slate-400 text-xs mt-1">Get started with a free budget ledger setup in 30 seconds.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            error={errors.name?.message}
            leftIcon={<UserIcon className="w-4 h-4" />}
            {...register('name')}
          />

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
          <Input
            label="Password"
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

          {/* Confirm Password */}
          <Input
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••••••"
            error={errors.confirmPassword?.message}
            leftIcon={<Lock className="w-4 h-4" />}
            {...register('confirmPassword')}
          />

          {/* Submit Trigger */}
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
          <Link to="/login" className="text-blue-600 font-bold hover:underline">
            Sign In
          </Link>
        </div>
      </Card>
    </motion.div>
  );
};
export default Register;
