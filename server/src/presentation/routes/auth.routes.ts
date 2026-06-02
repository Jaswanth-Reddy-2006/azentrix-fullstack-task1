import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  verifyTwoFactorSchema,
  confirm2FASchema,
} from '../../application/validators/auth.validator.js';

const router = Router();
const controller = new AuthController();

// Public auth routes
router.post('/register', validateRequest(registerSchema), controller.register);
router.post('/login', validateRequest(loginSchema), controller.login);
router.post('/verify-2fa', validateRequest(verifyTwoFactorSchema), controller.verifyTwoFactor);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.post('/forgot-password', validateRequest(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), controller.resetPassword);
router.post('/verify-email', validateRequest(verifyEmailSchema), controller.verifyEmail);


// Protected auth routes (require valid JWT accessToken)
router.get('/me', protect as any, controller.me as any);
router.post('/resend-verification', protect as any, controller.resendVerification as any);
router.put('/profile', protect as any, controller.updateProfile as any);
router.put('/change-password', protect as any, controller.changePassword as any);

// Two-Factor Authentication setup, confirmation, and disable routes
router.post('/enable-2fa/setup', protect as any, controller.generate2FA as any);
router.post('/enable-2fa/confirm', protect as any, validateRequest(confirm2FASchema), controller.enable2FA as any);
router.post('/disable-2fa', protect as any, validateRequest(confirm2FASchema), controller.disable2FA as any);

export default router;
