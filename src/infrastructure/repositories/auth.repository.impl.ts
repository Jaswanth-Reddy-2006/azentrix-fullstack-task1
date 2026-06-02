import type { IAuthRepository } from '../../domain/repositories/auth.repository';
import type { User, AuthResponse } from '../../domain/models/user.model';
import { apiClient } from '../api/api-client';

export class AuthRepository implements IAuthRepository {
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/register', { name, email, password });
    return response.data.data || response.data;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data.data || response.data;
  }

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  }

  async verifyEmail(token: string): Promise<void> {
    await apiClient.post('/auth/verify-email', { token });
  }

  async resendVerificationEmail(): Promise<void> {
    await apiClient.post('/auth/resend-verification');
  }

  async requestPasswordReset(email: string): Promise<string> {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data.resetToken || response.data.data?.resetToken || '';
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/reset-password', { token, newPassword });
  }

  async verifyTwoFactor(code: string, twoFactorToken: string): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/verify-2fa', { code, twoFactorToken });
    return response.data.data || response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get('/auth/me');
    return response.data.data || response.data;
  }

  async updateProfile(name: string, email: string, avatar?: string): Promise<User> {
    const response = await apiClient.put('/auth/profile', { name, email, avatar });
    return response.data.data || response.data;
  }

  async changePassword(currentPass: string, newPass: string): Promise<void> {
    await apiClient.put('/auth/change-password', { currentPassword: currentPass, newPassword: newPass });
  }

  getGoogleOAuthUrl(): string {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
    const redirectUri = `${window.location.origin}/oauth/callback`;
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=profile%20email`;
  }

  async loginWithGoogle(code: string): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/google', { code });
    return response.data.data || response.data;
  }

  async setupTwoFactor(): Promise<{ secret: string; otpauthUrl: string }> {
    const response = await apiClient.post('/auth/enable-2fa/setup');
    return response.data.data || response.data;
  }

  async confirmTwoFactor(code: string): Promise<User> {
    const response = await apiClient.post('/auth/enable-2fa/confirm', { code });
    return response.data.data || response.data;
  }

  async disableTwoFactor(code: string): Promise<User> {
    const response = await apiClient.post('/auth/disable-2fa', { code });
    return response.data.data || response.data;
  }
}
