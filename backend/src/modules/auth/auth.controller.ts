import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { authService } from './auth.service';

export class AuthController {
  registerStudent = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.registerStudent(req.body);
    return sendResponse(
      res,
      200,
      'OTP sent to your email. Verify OTP to complete registration.',
      result
    );
  });

  registerAgency = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.registerAgency(req.body);
    return sendResponse(
      res,
      200,
      'OTP sent to your email. Verify OTP to submit agency registration.',
      result
    );
  });

  verifyRegistrationOtp = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.verifyRegistrationOtp({
      ...req.body,
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return sendResponse(
      res,
      201,
      'Account created and verified successfully',
      result
    );
  });

  resendRegistrationOtp = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.resendRegistrationOtp(req.body.email);
    return sendResponse(res, 200, 'New OTP sent to your email', result);
  });

  googleAuth = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.googleAuth({
      ...req.body,
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return sendResponse(
      res,
      result.isNewUser ? 201 : 200,
      result.isNewUser
        ? 'Account registered with Google successfully'
        : 'Logged in with Google successfully',
      result
    );
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login({
      ...req.body,
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    return sendResponse(res, 200, 'Login successful', result);
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    await authService.logout(req.user!.id, req.body.refreshToken);
    return sendResponse(res, 200, 'Logged out successfully');
  });

  refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const tokens = await authService.refreshToken(req.body.refreshToken);
    return sendResponse(res, 200, 'Token refreshed successfully', tokens);
  });

  verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    await authService.verifyEmail(req.body.token);
    return sendResponse(res, 200, 'Email verified successfully');
  });

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body.email);
    return sendResponse(
      res,
      200,
      'If that email exists, a password reset link has been sent',
      result
    );
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    return sendResponse(res, 200, 'Password has been reset successfully');
  });

  changePassword = asyncHandler(async (req: Request, res: Response) => {
    await authService.changePassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    return sendResponse(res, 200, 'Password changed successfully');
  });

  getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.getMe(req.user!.id);
    return sendResponse(res, 200, 'User profile fetched successfully', user);
  });
}

export const authController = new AuthController();
