import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { UserRepositoryImpl } from '../../infrastructure/repositories/UserRepositoryImpl.js';
import { AppError } from '../../domain/errors/AppError.js';
import { generateAccessToken, generateRefreshToken } from '../../infrastructure/security/jwt.js';
import { generateTOTPSecret, verifyTOTP } from '../../infrastructure/security/totp.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

const userRepository = new UserRepositoryImpl();
const JWT_SECRET = process.env.JWT_SECRET || 'budgetflow_fallback_jwt_secret_token_key_99';

export class AuthController {
  /**
   * Register a new user
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body;

      const existingUser = await userRepository.findByEmail(email);
      if (existingUser) {
        return next(new AppError('Email is already registered', 400));
      }

      // Generate verification token for verification flow
      const emailVerificationToken = crypto.randomBytes(32).toString('hex');

      const user = await userRepository.create({
        name,
        email,
        password,
        avatar: '',
        emailVerificationToken,
      });

      console.log(`\n--- [DEVELOPMENT ONLY] ---`);
      console.log(`New user registered: ${email}`);
      console.log(`Email verification token: ${emailVerificationToken}`);
      console.log(`Verification URL: http://localhost:5173/verify-email?token=${emailVerificationToken}`);
      console.log(`-------------------------\n`);

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      res.status(201).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Log in user
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      const user = await userRepository.findByEmail(email);
      if (!user || !user.password) {
        return next(new AppError('Invalid email or password', 401));
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return next(new AppError('Invalid email or password', 401));
      }

      if (user.isTwoFactorEnabled) {
        // Generate a temporary 2FA token valid for 5 minutes
        const twoFactorToken = jwt.sign({ userId: user.id, isTemp: true }, JWT_SECRET, {
          expiresIn: '5m',
        });

        res.status(200).json({
          success: true,
          data: {
            requireTwoFactor: true,
            twoFactorToken,
          },
        });
        return;
      }

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify two-factor authentication code
   */
  async verifyTwoFactor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code, twoFactorToken } = req.body;

      let decoded: any;
      try {
        decoded = jwt.verify(twoFactorToken, JWT_SECRET);
      } catch (err) {
        return next(new AppError('Two-factor session expired or invalid', 401));
      }

      if (!decoded.isTemp || !decoded.userId) {
        return next(new AppError('Invalid two-factor session token', 400));
      }

      const user = await userRepository.findById(decoded.userId);
      if (!user || !user.twoFactorSecret) {
        return next(new AppError('Two-factor authentication not configured for this user', 400));
      }

      const isValid = verifyTOTP(user.twoFactorSecret, code);
      if (!isValid) {
        return next(new AppError('Invalid authentication code', 401));
      }

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh access token
   */
  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return next(new AppError('Refresh token is required', 400));
      }

      let payload: any;
      try {
        const { verifyRefreshToken } = await import('../../infrastructure/security/jwt.js');
        payload = verifyRefreshToken(refreshToken);
      } catch (err) {
        return next(new AppError('Invalid or expired refresh token', 401));
      }

      const user = await userRepository.findById(payload.userId);
      if (!user) {
        return next(new AppError('User not found', 404));
      }

      const accessToken = generateAccessToken(user.id);
      const newRefreshToken = generateRefreshToken(user.id);

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          refreshToken: newRefreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Log out user
   */
  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // In a real production application, you would blacklist/invalidate the token
      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Request password reset link (forgot password)
   */
  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;

      const user = await userRepository.findByEmail(email);
      if (!user) {
        return next(new AppError('No user found with that email address', 404));
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes from now

      await userRepository.update(user.id, {
        resetPasswordToken: resetToken,
        resetPasswordExpire,
      });

      console.log(`\n--- [DEVELOPMENT ONLY] ---`);
      console.log(`Password reset requested for: ${email}`);
      console.log(`Reset token: ${resetToken}`);
      console.log(`Reset URL: http://localhost:5173/reset-password?token=${resetToken}`);
      console.log(`-------------------------\n`);

      res.status(200).json({
        success: true,
        message: 'Password reset link generated and logged to terminal',
        data: {
          resetToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reset password using token
   */
  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, newPassword } = req.body;

      const user = await userRepository.findByResetToken(token);
      if (!user) {
        return next(new AppError('Password reset token is invalid or has expired', 400));
      }

      // Update password (pre-save hook will automatically hash this in UserModel)
      await userRepository.update(user.id, {
        password: newPassword,
        resetPasswordToken: undefined,
        resetPasswordExpire: undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Password updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify user's email address
   */
  async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.body;

      const user = await userRepository.findByVerificationToken(token);
      if (!user) {
        return next(new AppError('Verification token is invalid or has expired', 400));
      }

      await userRepository.update(user.id, {
        isEmailVerified: true,
        emailVerificationToken: undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Email address verified successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Resend email verification link (requires authentication)
   */
  async resendVerification(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const user = await userRepository.findById(userId);
      if (!user) {
        return next(new AppError('User not found', 404));
      }

      if (user.isEmailVerified) {
        return next(new AppError('Email address is already verified', 400));
      }

      const emailVerificationToken = crypto.randomBytes(32).toString('hex');
      await userRepository.update(user.id, { emailVerificationToken });

      console.log(`\n--- [DEVELOPMENT ONLY] ---`);
      console.log(`Resending verification to: ${user.email}`);
      console.log(`Email verification token: ${emailVerificationToken}`);
      console.log(`Verification URL: http://localhost:5173/verify-email?token=${emailVerificationToken}`);
      console.log(`-------------------------\n`);

      res.status(200).json({
        success: true,
        message: 'Verification link resent successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get currently authenticated user details
   */
  async me(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const user = await userRepository.findById(userId);
      if (!user) {
        return next(new AppError('User not found', 404));
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user profile settings
   */
  async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { name, email, avatar } = req.body;

      // If email is being changed, verify it is not already taken
      if (email) {
        const emailUser = await userRepository.findByEmail(email);
        if (emailUser && emailUser.id !== userId) {
          return next(new AppError('Email address is already in use', 400));
        }
      }

      const user = await userRepository.findById(userId);
      if (!user) {
        return next(new AppError('User not found', 404));
      }

      const updateData: Partial<typeof user> = {};
      if (name) updateData.name = name;
      if (avatar) updateData.avatar = avatar;
      
      // If email is changing, reset email verification status
      if (email && email !== user.email) {
        updateData.email = email;
        updateData.isEmailVerified = false;
        updateData.emailVerificationToken = crypto.randomBytes(32).toString('hex');

        console.log(`\n--- [DEVELOPMENT ONLY] ---`);
        console.log(`Email updated to: ${email}`);
        console.log(`Verification URL: http://localhost:5173/verify-email?token=${updateData.emailVerificationToken}`);
        console.log(`-------------------------\n`);
      }

      const updatedUser = await userRepository.update(userId, updateData);

      res.status(200).json({
        success: true,
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change user password (requires current password verification)
   */
  async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { currentPassword, newPassword } = req.body;

      const user = await userRepository.findById(userId);
      if (!user || !user.password) {
        return next(new AppError('User not found', 404));
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return next(new AppError('Current password is incorrect', 400));
      }

      // Password hashing is performed automatically by User schema pre-save hook
      await userRepository.update(userId, { password: newPassword });

      res.status(200).json({
        success: true,
        message: 'Password updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle Google sign-in redirect (GET) & API code exchange (POST)
   */
  async googleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Find or create mock Google User
      const googleEmail = 'google-user@budgetflow.com';
      let user = await userRepository.findByEmail(googleEmail);
      if (!user) {
        user = await userRepository.create({
          name: 'Google Test User',
          email: googleEmail,
          password: crypto.randomBytes(16).toString('hex'), // Random password
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        });
        // Set as verified since Google verifies accounts
        await userRepository.update(user.id, { isEmailVerified: true });
        user.isEmailVerified = true;
      }

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      // Check if this was a GET request (browser redirect)
      if (req.method === 'GET') {
        res.redirect(`http://localhost:5173/login?token=${accessToken}&refreshToken=${refreshToken}`);
        return;
      }

      // Otherwise respond with normal JSON for API code validation calls (POST)
      res.status(200).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate 2FA secret (setup phase)
   */
  async generate2FA(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const user = await userRepository.findById(userId);
      if (!user) {
        return next(new AppError('User not found', 404));
      }

      const { secret, otpauthUrl } = generateTOTPSecret(user.email);
      await userRepository.update(userId, { twoFactorSecret: secret });

      console.log(`\n--- [DEVELOPMENT ONLY] ---`);
      console.log(`2FA configuration initiated for: ${user.email}`);
      console.log(`Secret: ${secret}`);
      console.log(`Provisioning URL: ${otpauthUrl}`);
      console.log(`-------------------------\n`);

      res.status(200).json({
        success: true,
        data: {
          secret,
          otpauthUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Enable 2FA (confirm setup phase)
   */
  async enable2FA(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { code } = req.body;
      const user = await userRepository.findById(userId);
      if (!user || !user.twoFactorSecret) {
        return next(new AppError('2FA is not configured or setup not initiated', 400));
      }

      const isValid = verifyTOTP(user.twoFactorSecret, code);
      if (!isValid) {
        return next(new AppError('Invalid verification code', 400));
      }

      const updatedUser = await userRepository.update(userId, { isTwoFactorEnabled: true });

      res.status(200).json({
        success: true,
        message: 'Two-factor authentication enabled successfully',
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Disable 2FA
   */
  async disable2FA(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { code } = req.body;
      const user = await userRepository.findById(userId);
      if (!user || !user.isTwoFactorEnabled || !user.twoFactorSecret) {
        return next(new AppError('2FA is not active for this user', 400));
      }

      const isValid = verifyTOTP(user.twoFactorSecret, code);
      if (!isValid) {
        return next(new AppError('Invalid verification code', 400));
      }

      const updatedUser = await userRepository.update(userId, {
        isTwoFactorEnabled: false,
        twoFactorSecret: undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Two-factor authentication disabled successfully',
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default AuthController;
