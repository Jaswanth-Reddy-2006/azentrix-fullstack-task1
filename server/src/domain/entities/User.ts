export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  isEmailVerified: boolean;
  isTwoFactorEnabled: boolean;
  twoFactorSecret?: string;
  resetPasswordToken?: string;
  resetPasswordExpire?: number;
  emailVerificationToken?: string;
  createdAt: Date;
  updatedAt: Date;
}
