import type { User, AuthResponse } from '../models/user.model';

export interface IAuthRepository {
  register(name: string, email: string, password: string): Promise<AuthResponse>;
  login(email: string, password: string): Promise<AuthResponse>;
  logout(): Promise<void>;
  verifyEmail(token: string): Promise<void>;
  resendVerificationEmail(): Promise<void>;
  requestPasswordReset(email: string): Promise<string>; // Returns reset token directly for dev/visual checks
  resetPassword(token: string, newPassword: string): Promise<void>;
  verifyTwoFactor(code: string, twoFactorToken: string): Promise<AuthResponse>;
  getCurrentUser(): Promise<User>;
  updateProfile(name: string, email: string, avatar?: string): Promise<User>;
  changePassword(currentPass: string, newPass: string): Promise<void>;
  getGoogleOAuthUrl(): string;
  loginWithGoogle(code: string): Promise<AuthResponse>;
  setupTwoFactor(): Promise<{ secret: string; otpauthUrl: string }>;
  confirmTwoFactor(code: string): Promise<User>;
  disableTwoFactor(code: string): Promise<User>;
}
