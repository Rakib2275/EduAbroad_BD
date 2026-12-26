import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerStudentSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
  currentCity: z.string().optional(),
});

export const registerAgencySchema = z.object({
  fullName: z.string().min(2, 'Contact person name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().min(8, 'Valid phone number is required'),
  agencyName: z.string().min(2, 'Agency name is required'),
  registrationNumber: z.string().optional(),
  establishedYear: z.coerce.number().int().min(1950).max(2030).optional(),
  officeAddress: z.string().min(5, 'Office address is required'),
  city: z.string().min(2, 'City is required'),
  website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  description: z.string().optional(),
});

export const otpSchema = z.object({
  email: z.string().email('Valid email is required'),
  otp: z
    .string()
    .length(6, 'Enter the 6-digit verification code')
    .regex(/^\d{6}$/, 'OTP must be 6 digits'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

export const academicRecordSchema = z.object({
  level: z.enum(['SSC', 'HSC', 'O_LEVEL', 'A_LEVEL', 'DIPLOMA', 'BSC', 'MSC']),
  institutionName: z.string().min(2, 'Institution name is required'),
  boardOrUni: z.string().optional(),
  majorOrGroup: z.string().optional(),
  gpaOrCgpa: z.coerce.number().min(0).max(10),
  scale: z.coerce.number().min(1).max(10).default(5.0),
  passingYear: z.coerce.number().int().min(1985).max(2032),
  isCompleted: z.boolean().default(true),
});

export const applicationSchema = z.object({
  agencyId: z.string().uuid('Please select an agency'),
  countryId: z.string().uuid('Please select a destination country'),
  universityId: z.string().uuid().optional().or(z.literal('')),
  programId: z.string().uuid().optional().or(z.literal('')),
  intake: z.string().min(2, 'Target intake is required'),
  documentShareConsent: z
    .boolean()
    .refine((v) => v === true, 'You must consent to share your documents with the agency'),
  studentNotes: z.string().max(1500).optional(),
});
