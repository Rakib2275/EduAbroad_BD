import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { authLimiter } from '../../middleware/rateLimit.middleware';
import { authController } from './auth.controller';
import {
  registerStudentSchema,
  registerAgencySchema,
  verifyRegistrationOtpSchema,
  resendRegistrationOtpSchema,
  googleAuthSchema,
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from './auth.validation';

const router = Router();

router.post(
  '/register/student',
  authLimiter,
  validate(registerStudentSchema),
  authController.registerStudent
);

router.post(
  '/register/agency',
  authLimiter,
  validate(registerAgencySchema),
  authController.registerAgency
);

router.post(
  '/verify-registration-otp',
  authLimiter,
  validate(verifyRegistrationOtpSchema),
  authController.verifyRegistrationOtp
);

router.post(
  '/resend-registration-otp',
  authLimiter,
  validate(resendRegistrationOtpSchema),
  authController.resendRegistrationOtp
);

router.post(
  '/google',
  authLimiter,
  validate(googleAuthSchema),
  authController.googleAuth
);

router.post('/login', authLimiter, validate(loginSchema), authController.login);

router.post('/logout', authenticate, validate(logoutSchema), authController.logout);

router.post(
  '/refresh-token',
  authLimiter,
  validate(refreshTokenSchema),
  authController.refreshToken
);

router.post('/verify-email', validate(verifyEmailSchema), authController.verifyEmail);

router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

router.patch(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

router.get('/me', authenticate, authController.getMe);

export default router;
