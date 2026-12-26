import { api } from '@/lib/api';
import { ApiResponse, AuthUser } from '@/types';

export interface AuthSuccessPayload {
  user: AuthUser;
  tokens: { accessToken: string; refreshToken: string };
  redirectTo?: string;
  isNewUser?: boolean;
}

export const authService = {
  async registerStudent(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    currentCity?: string;
  }) {
    const res = await api.post<
      ApiResponse<{ email: string; expiresInMinutes: number; devOtp?: string }>
    >('/auth/register/student', payload);
    return res.data;
  },

  async registerAgency(payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    agencyName: string;
    registrationNumber?: string;
    establishedYear?: number;
    officeAddress: string;
    city: string;
    website?: string;
    supportedCountries?: string[];
    description?: string;
  }) {
    const res = await api.post<
      ApiResponse<{ email: string; expiresInMinutes: number; devOtp?: string }>
    >('/auth/register/agency', payload);
    return res.data;
  },

  async verifyRegistrationOtp(payload: { email: string; otp: string }) {
    const res = await api.post<ApiResponse<AuthSuccessPayload>>(
      '/auth/verify-registration-otp',
      payload
    );
    return res.data;
  },

  async resendRegistrationOtp(email: string) {
    const res = await api.post<
      ApiResponse<{ email: string; expiresInMinutes: number; devOtp?: string }>
    >('/auth/resend-registration-otp', { email });
    return res.data;
  },

  async googleAuth(payload: { idToken: string }) {
    const res = await api.post<ApiResponse<AuthSuccessPayload>>('/auth/google', payload);
    return res.data;
  },

  async login(payload: { email: string; password: string }) {
    const res = await api.post<ApiResponse<AuthSuccessPayload>>('/auth/login', payload);
    return res.data;
  },

  async logout(refreshToken?: string | null) {
    const res = await api.post<ApiResponse<void>>('/auth/logout', {
      refreshToken: refreshToken ?? undefined,
    });
    return res.data;
  },

  async forgotPassword(email: string) {
    const res = await api.post<ApiResponse<{ sent: boolean; resetToken?: string }>>(
      '/auth/forgot-password',
      { email }
    );
    return res.data;
  },

  async resetPassword(payload: { token: string; newPassword: string }) {
    const res = await api.post<ApiResponse<void>>('/auth/reset-password', payload);
    return res.data;
  },

  async verifyEmail(token: string) {
    const res = await api.post<ApiResponse<void>>('/auth/verify-email', { token });
    return res.data;
  },

  async changePassword(payload: { currentPassword: string; newPassword: string }) {
    const res = await api.patch<ApiResponse<void>>('/auth/change-password', payload);
    return res.data;
  },

  async getMe() {
    const res = await api.get<ApiResponse<AuthUser>>('/auth/me');
    return res.data.data!;
  },
};
