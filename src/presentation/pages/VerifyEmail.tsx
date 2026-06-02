import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Sparkles, Key } from 'lucide-react';
import { AuthRepository } from '../../infrastructure/repositories/auth.repository.impl';
import { useToastStore } from '../../application/store/toastStore';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';

const authRepository = new AuthRepository();

export const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  const { showToast } = useToastStore();
  const navigate = useNavigate();

  const [token, setToken] = useState(tokenFromUrl);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleVerify = async (verifyToken: string) => {
    if (!verifyToken.trim()) return;
    setStatus('loading');
    try {
      await authRepository.verifyEmail(verifyToken);
      setStatus('success');
      showToast('Email verified successfully! You can now log in.', 'success');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Verification failed. Token may be invalid or expired.');
      showToast(err.message || 'Verification failed.', 'error');
    }
  };

  useEffect(() => {
    if (tokenFromUrl) {
      handleVerify(tokenFromUrl);
    }
  }, [tokenFromUrl]);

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
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" /> Verify Email
          </h3>
          <p className="text-slate-400 text-xs mt-1">
            Confirm your email address to enable transactions tracking.
          </p>
        </div>

        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center py-8 gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-xs font-semibold animate-pulse">Verifying token on server...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-500 mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-800">Email Verified!</h4>
              <p className="text-slate-400 text-[10px] font-medium">Redirecting you to the login screen...</p>
            </div>
          </div>
        )}

        {(status === 'idle' || status === 'error') && (
          <div className="space-y-6">
            {status === 'error' && (
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-[10px] font-semibold text-red-500 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Verification Error</p>
                  <p className="text-red-400 mt-0.5 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <Input
                label="Verification Token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification token or link code"
                leftIcon={<Key className="w-4 h-4" />}
              />
              <Button
                variant="primary"
                onClick={() => handleVerify(token)}
                className="w-full"
                disabled={!token.trim()}
              >
                Verify Code
              </Button>
            </div>
          </div>
        )}

        <div className="mt-8 text-center text-xs font-medium text-slate-500 border-t border-slate-100 pt-6">
          Need support?   
          <Link to="/login" className="text-blue-600 font-bold hover:underline ml-1">
            Back to login
          </Link>
        </div>
      </Card>
    </motion.div>
  );
};
export default VerifyEmail;
