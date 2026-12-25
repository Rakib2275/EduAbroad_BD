import { Role } from '@prisma/client';

export interface RegisterStudentInput {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  currentCity?: string;
}

export interface RegisterAgencyInput {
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
}

export interface VerifyRegistrationOtpInput {
  email: string;
  otp: string;
  userAgent?: string;
  ipAddress?: string;
}

export interface GoogleAuthInput {
  idToken: string;
  role?: Extract<Role, 'STUDENT' | 'AGENCY'>;
  agencyData?: Omit<RegisterAgencyInput, 'fullName' | 'email' | 'password'>;
  userAgent?: string;
  ipAddress?: string;
}

export interface LoginInput {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
