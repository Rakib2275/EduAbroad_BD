import { z } from 'zod';

export const registerStudentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().email('Valid email is required').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100),
    phone: z.string().min(8).max(20).optional(),
    currentCity: z.string().max(80).optional(),
  }),
});

export const registerAgencySchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(100),
    email: z.string().email().toLowerCase(),
    password: z.string().min(8).max(100),
    phone: z.string().min(8, 'Phone number is required').max(20),
    agencyName: z.string().min(2, 'Agency name is required').max(150),
    registrationNumber: z.string().max(100).optional(),
    establishedYear: z.coerce.number().int().min(1950).max(new Date().getFullYear()).optional(),
    officeAddress: z.string().min(5, 'Office address is required').max(300),
    city: z.string().min(2, 'City is required').max(80),
    website: z.string().url().optional().or(z.literal('')),
    supportedCountries: z.array(z.string()).optional(),
    description: z.string().max(2000).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});

export const logoutSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional(),
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Verification token is required'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
  }),
});

export const verifyRegistrationOtpSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required').toLowerCase(),
    otp: z
      .string()
      .length(6, 'OTP must be 6 digits')
      .regex(/^\d{6}$/, 'OTP must contain only digits'),
  }),
});

export const resendRegistrationOtpSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required').toLowerCase(),
  }),
});

export const googleAuthSchema = z.object({
  body: z.object({
    idToken: z.string().min(1, 'Google ID token is required'),
    role: z.enum(['STUDENT', 'AGENCY']).optional(),
    agencyData: z
      .object({
        phone: z.string().min(8).max(20),
        agencyName: z.string().min(2).max(150),
        registrationNumber: z.string().max(100).optional(),
        establishedYear: z.coerce
          .number()
          .int()
          .min(1950)
          .max(new Date().getFullYear())
          .optional(),
        officeAddress: z.string().min(5).max(300),
        city: z.string().min(2).max(80),
        website: z.string().url().optional().or(z.literal('')),
        supportedCountries: z.array(z.string()).optional(),
        description: z.string().max(2000).optional(),
      })
      .optional(),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
  }),
});
