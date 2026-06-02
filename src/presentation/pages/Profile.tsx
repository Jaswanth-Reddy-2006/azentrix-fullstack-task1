import React, { useState } from 'react';
import { User as UserIcon, Lock, Mail, Camera, Calendar, ShieldCheck, ShieldAlert, Key } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuthStore } from '../../application/store/authStore';
import { useToastStore } from '../../application/store/toastStore';

export const Profile: React.FC = () => {
  const { user, updateProfile, changePassword, setupTwoFactor, confirmTwoFactor, disableTwoFactor } = useAuthStore();
  const { showToast } = useToastStore();

  // Profile Edit State
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarBase64, setAvatarBase64] = useState(user?.avatar || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Two-Factor Authentication Setup State
  const [show2FAConfig, setShow2FAConfig] = useState(false);
  const [otpUrl, setOtpUrl] = useState('');
  const [totpSecret, setTotpSecret] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [isActivating2FA, setIsActivating2FA] = useState(false);
  const [disableCode, setDisableCode] = useState('');
  const [isDisabling2FA, setIsDisabling2FA] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Avatar image must be smaller than 2MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Name and email are required', 'error');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      await updateProfile(name.trim(), email.trim(), avatarBase64);
      showToast('Profile details updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile details', 'error');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('All password fields are required', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters long', 'error');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      showToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showToast(err.message || 'Failed to update security credentials', 'error');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleInitiate2FA = async () => {
    try {
      const response = await setupTwoFactor();
      setOtpUrl(response.otpauthUrl);
      setTotpSecret(response.secret);
      setShow2FAConfig(true);
      showToast('2FA secret generated. Please scan the QR code.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to initiate two-factor enrollment.', 'error');
    }
  };

  const handleConfirm2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmCode.length !== 6 || isNaN(Number(confirmCode))) {
      showToast('Verification code must be exactly 6 digits', 'error');
      return;
    }

    setIsActivating2FA(true);
    try {
      await confirmTwoFactor(confirmCode);
      showToast('Two-factor authentication successfully enabled!', 'success');
      setShow2FAConfig(false);
      setConfirmCode('');
    } catch (err: any) {
      showToast(err.message || 'Invalid verification code. Try again.', 'error');
    } finally {
      setIsActivating2FA(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disableCode.length !== 6 || isNaN(Number(disableCode))) {
      showToast('Verification code must be exactly 6 digits', 'error');
      return;
    }

    setIsDisabling2FA(true);
    try {
      await disableTwoFactor(disableCode);
      showToast('Two-factor authentication has been disabled.', 'info');
      setDisableCode('');
    } catch (err: any) {
      showToast(err.message || 'Invalid confirmation code. Try again.', 'error');
    } finally {
      setIsDisabling2FA(false);
    }
  };

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const userInitials = user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'US';

  // Construct QR server URL
  const qrCodeUrl = otpUrl 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(otpUrl)}`
    : '';

  return (
    <div className="space-y-8 page-container">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          User Profile
        </h2>
        <p className="text-slate-400 text-xs mt-1">
          Manage your account information, credentials, and two-factor authentication.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Summary Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" hoverable={false} className="text-center py-8">
            <div className="relative w-24 h-24 mx-auto">
              {avatarBase64 ? (
                <img
                  src={avatarBase64}
                  alt={user?.name}
                  className="w-24 h-24 rounded-3xl object-cover border-2 border-white shadow-md"
                />
              ) : (
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  {userInitials}
                </div>
              )}

              {/* Upload Overlay Icon */}
              <label className="absolute bottom-[-6px] right-[-6px] w-8 h-8 rounded-full bg-slate-800 border-2 border-white hover:bg-slate-700 text-white flex items-center justify-center shadow-md cursor-pointer transition-colors">
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>

            <h3 className="text-base font-bold text-slate-800 mt-4 leading-tight">
              {user?.name}
            </h3>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1">
              SaaS Account Owner
            </p>

            <div className="mt-8 border-t border-slate-100/50 pt-6 px-4 space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">Email Address</span>
                <span className="text-slate-700 font-semibold truncate max-w-[150px]">{user?.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined On
                </span>
                <span className="text-slate-700 font-semibold">{formattedDate}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Side: Profile Details & Password Card */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Account Information */}
          <Card
            variant="glass"
            title="Account Information"
            subtitle="Change your username, email, and display avatar"
            hoverable={false}
          >
            <form onSubmit={handleUpdateProfileSubmit} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingProfile}>
                  Update Profile Details
                </Button>
              </div>
            </form>
          </Card>

          {/* Card 2: Security Credentials */}
          <Card
            variant="glass"
            title="Security Credentials"
            subtitle="Change your password regularly to secure your budget logs"
            hoverable={false}
          >
            <form onSubmit={handleChangePasswordSubmit} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Current Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingPassword}>
                  Update Security Password
                </Button>
              </div>
            </form>
          </Card>

          {/* Card 3: Two-Factor Authentication Management */}
          <Card
            variant="glass"
            title="Two-Factor Authentication (2FA)"
            subtitle="Secure your account using time-based one-time passcodes"
            hoverable={false}
          >
            <div className="space-y-4 pt-2">
              {/* Active / Inactive Banner */}
              <div className={`p-4 rounded-2xl flex items-start gap-3.5 border ${
                user?.isTwoFactorEnabled
                  ? 'bg-emerald-50/50 border-emerald-100/80 text-slate-700'
                  : 'bg-slate-50 border-slate-100 text-slate-600'
              }`}>
                {user?.isTwoFactorEnabled ? (
                  <>
                    <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Two-factor authentication is active</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5 leading-relaxed">
                        Your account is secured with time-based credentials. When signing in, you will be prompted for an OTP code.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Two-factor authentication is not configured</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5 leading-relaxed">
                        Add an extra layer of security to your personal ledger. Scan a QR code using apps like Google Authenticator or Authy.
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* 2FA Enable Setup Process */}
              {!user?.isTwoFactorEnabled && !show2FAConfig && (
                <div className="flex justify-end pt-2">
                  <Button type="button" variant="primary" size="sm" onClick={handleInitiate2FA}>
                    Set Up Two-Factor Authentication
                  </Button>
                </div>
              )}

              {show2FAConfig && (
                <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/30 space-y-5">
                  <h5 className="text-xs font-bold text-slate-700">Set Up Your Authenticator App</h5>
                  
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    {/* QR Code Container */}
                    <div className="shrink-0 flex items-center justify-center bg-white p-3 border border-slate-100 rounded-2xl shadow-sm">
                      {qrCodeUrl ? (
                        <img src={qrCodeUrl} alt="2FA Scan Code" className="w-36 h-36" />
                      ) : (
                        <div className="w-36 h-36 bg-slate-50 animate-pulse rounded-xl" />
                      )}
                    </div>

                    {/* Step Instructions */}
                    <div className="space-y-3.5 text-xs text-slate-500 font-medium">
                      <p className="leading-relaxed">
                        1. Open your TOTP authenticator application (Google Authenticator, Microsoft Authenticator, Authy, etc.).
                      </p>
                      <p className="leading-relaxed">
                        2. Scan the QR code, or enter the following secret key manually:
                      </p>
                      <div className="bg-slate-100 border border-slate-200 px-3 py-2.5 rounded-xl font-mono text-[11px] font-bold text-slate-700 select-all text-center md:text-left select-text">
                        {totpSecret}
                      </div>
                    </div>
                  </div>

                  {/* Code confirmation form */}
                  <form onSubmit={handleConfirm2FA} className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="max-w-xs space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Enter 6-Digit Code
                      </label>
                      <Input
                        type="text"
                        maxLength={6}
                        placeholder="e.g. 123456"
                        value={confirmCode}
                        onChange={(e) => setConfirmCode(e.target.value.replace(/[^0-9]/g, ''))}
                        leftIcon={<Key className="w-4 h-4" />}
                      />
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShow2FAConfig(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isActivating2FA}
                      >
                        Activate 2FA Security
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* 2FA Disable Process */}
              {user?.isTwoFactorEnabled && (
                <form onSubmit={handleDisable2FA} className="border-t border-slate-100/50 pt-4 space-y-4">
                  <h5 className="text-xs font-bold text-slate-700">Disable Two-Factor Authentication</h5>
                  <p className="text-[10px] text-slate-400 font-medium leading-relaxed max-w-xl">
                    For your protection, you must confirm your active 2FA security code to disable two-factor authentication.
                  </p>
                  
                  <div className="max-w-xs space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Verification Code
                    </label>
                    <Input
                      type="text"
                      maxLength={6}
                      placeholder="e.g. 123456"
                      value={disableCode}
                      onChange={(e) => setDisableCode(e.target.value.replace(/[^0-9]/g, ''))}
                      leftIcon={<Key className="w-4 h-4" />}
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="danger"
                      size="sm"
                      isLoading={isDisabling2FA}
                    >
                      Disable 2FA Security
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
