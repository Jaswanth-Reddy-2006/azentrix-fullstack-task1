import React, { useState } from 'react';
import { User as UserIcon, Lock, Mail, Camera, Calendar } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export const Profile: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { showToast } = useToast();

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
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await changePassword(currentPassword, newPassword, confirmPassword);
      showToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setIsUpdatingPassword(false);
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

  return (
    <div className="space-y-8 page-container">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          User Profile
        </h2>
        <p className="text-slate-400 text-xs mt-1">
          Manage your account information, credentials, and avatar.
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
                  className="w-24 h-24 rounded-3xl object-cover border-2 border-slate-100 shadow-md"
                />
              ) : (
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-primary-indigo to-accent-cyan flex items-center justify-center text-white text-2xl font-bold shadow-md">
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

        {/* Right Side: Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Form 1: Edit Profile details */}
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
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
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
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingProfile}>
                  Update Profile details
                </Button>
              </div>
            </form>
          </Card>

          {/* Form 2: Change Password */}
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
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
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
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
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
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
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
        </div>
      </div>
    </div>
  );
};
export default Profile;
