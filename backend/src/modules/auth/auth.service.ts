import {
  Role,
  UserStatus,
  AgencyStatus,
  TokenType,
  Prisma,
} from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import { ApiError } from '../../utils/apiError';
import {
  hashPassword,
  comparePassword,
  hashToken,
  generateRandomToken,
  generateNumericOtp,
} from '../../utils/hash';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt';
import {
  sendRegistrationOtpEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendResetPasswordSuccessEmail,
} from '../../utils/mailer';
import {
  RegisterStudentInput,
  RegisterAgencyInput,
  VerifyRegistrationOtpInput,
  GoogleAuthInput,
  LoginInput,
} from './auth.interface';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID || undefined);

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export class AuthService {
  private async createSessionAndTokens(
    userId: string,
    email: string,
    role: Role,
    userAgent?: string,
    ipAddress?: string
  ) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: {
        userId,
        refreshTokenHash: 'pending',
        userAgent,
        ipAddress,
        expiresAt,
      },
    });

    const accessToken = signAccessToken({ sub: userId, email, role });
    const refreshToken = signRefreshToken({ sub: userId, sessionId: session.id });

    await prisma.session.update({
      where: { id: session.id },
      data: { refreshTokenHash: hashToken(refreshToken) },
    });

    return { accessToken, refreshToken };
  }

  async registerStudent(input: RegisterStudentInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw ApiError.conflict('Email is already registered');
    }

    const passwordHash = await hashPassword(input.password);
    const otp = generateNumericOtp(6);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.pendingRegistration.upsert({
      where: { email: input.email },
      update: {
        passwordHash,
        fullName: input.fullName,
        phone: input.phone,
        role: Role.STUDENT,
        payload: { currentCity: input.currentCity } as Prisma.InputJsonValue,
        otpHash: hashToken(otp),
        attempts: 0,
        expiresAt,
      },
      create: {
        email: input.email,
        passwordHash,
        fullName: input.fullName,
        phone: input.phone,
        role: Role.STUDENT,
        payload: { currentCity: input.currentCity } as Prisma.InputJsonValue,
        otpHash: hashToken(otp),
        expiresAt,
      },
    });

    await sendRegistrationOtpEmail(input.email, input.fullName, otp);

    return {
      email: input.email,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      ...(env.NODE_ENV === 'development' && { devOtp: otp }),
    };
  }

  async registerAgency(input: RegisterAgencyInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw ApiError.conflict('Email is already registered');
    }

    const passwordHash = await hashPassword(input.password);
    const otp = generateNumericOtp(6);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    const agencyPayload = {
      agencyName: input.agencyName,
      registrationNumber: input.registrationNumber,
      establishedYear: input.establishedYear,
      officeAddress: input.officeAddress,
      city: input.city,
      website: input.website || undefined,
      supportedCountries: input.supportedCountries ?? [],
      description: input.description,
    };

    await prisma.pendingRegistration.upsert({
      where: { email: input.email },
      update: {
        passwordHash,
        fullName: input.fullName,
        phone: input.phone,
        role: Role.AGENCY,
        payload: agencyPayload as Prisma.InputJsonValue,
        otpHash: hashToken(otp),
        attempts: 0,
        expiresAt,
      },
      create: {
        email: input.email,
        passwordHash,
        fullName: input.fullName,
        phone: input.phone,
        role: Role.AGENCY,
        payload: agencyPayload as Prisma.InputJsonValue,
        otpHash: hashToken(otp),
        expiresAt,
      },
    });

    await sendRegistrationOtpEmail(input.email, input.fullName, otp);

    return {
      email: input.email,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      ...(env.NODE_ENV === 'development' && { devOtp: otp }),
    };
  }

  async verifyRegistrationOtp(input: VerifyRegistrationOtpInput) {
    const pending = await prisma.pendingRegistration.findUnique({
      where: { email: input.email },
    });

    if (!pending) {
      throw ApiError.badRequest(
        'No pending registration found for this email. Please sign up again.'
      );
    }

    if (pending.expiresAt < new Date()) {
      throw ApiError.badRequest('OTP has expired. Please request a new OTP.');
    }

    if (pending.attempts >= MAX_OTP_ATTEMPTS) {
      throw ApiError.tooManyRequests(
        'Too many invalid OTP attempts. Please request a new OTP.'
      );
    }

    if (pending.otpHash !== hashToken(input.otp)) {
      await prisma.pendingRegistration.update({
        where: { id: pending.id },
        data: { attempts: { increment: 1 } },
      });
      throw ApiError.badRequest('Invalid OTP code');
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: pending.email },
    });
    if (existingUser) {
      await prisma.pendingRegistration.delete({ where: { id: pending.id } });
      throw ApiError.conflict('Email is already registered');
    }

    const payload = (pending.payload as Record<string, unknown>) ?? {};

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: pending.email,
          passwordHash: pending.passwordHash,
          fullName: pending.fullName,
          phone: pending.phone,
          role: pending.role,
          status: UserStatus.ACTIVE,
          isEmailVerified: true,
          lastLoginAt: new Date(),
        },
      });

      let studentId: string | null = null;
      let agency: { id: string; name: string; slug: string; status: AgencyStatus } | null =
        null;

      if (pending.role === Role.STUDENT) {
        const student = await tx.studentProfile.create({
          data: {
            userId: user.id,
            currentCity: (payload.currentCity as string | undefined) ?? undefined,
          },
        });
        studentId = student.id;
      } else if (pending.role === Role.AGENCY) {
        const agencyName = (payload.agencyName as string) || `${pending.fullName} Agency`;
        const uniqueSlug = `${slugify(agencyName)}-${Date.now().toString(36)}`;
        agency = await tx.agency.create({
          data: {
            userId: user.id,
            name: agencyName,
            slug: uniqueSlug,
            registrationNumber: payload.registrationNumber as string | undefined,
            establishedYear: payload.establishedYear as number | undefined,
            email: pending.email,
            phone: pending.phone || '',
            officeAddress: (payload.officeAddress as string) || '',
            city: (payload.city as string) || '',
            website: (payload.website as string | undefined) || undefined,
            supportedCountries: (payload.supportedCountries as string[]) ?? [],
            description: payload.description as string | undefined,
            status: AgencyStatus.PENDING,
          },
          select: { id: true, name: true, slug: true, status: true },
        });
      }

      await tx.pendingRegistration.delete({ where: { id: pending.id } });

      return { user, studentId, agency };
    });

    const tokens = await this.createSessionAndTokens(
      created.user.id,
      created.user.email,
      created.user.role,
      input.userAgent,
      input.ipAddress
    );

    sendWelcomeEmail(created.user.email, created.user.fullName).catch(() => undefined);

    return {
      user: {
        id: created.user.id,
        email: created.user.email,
        fullName: created.user.fullName,
        role: created.user.role,
        isEmailVerified: created.user.isEmailVerified,
        studentId: created.studentId,
        agency: created.agency,
      },
      tokens,
      redirectTo: '/',
    };
  }

  async resendRegistrationOtp(email: string) {
    const pending = await prisma.pendingRegistration.findUnique({
      where: { email },
    });

    if (!pending) {
      throw ApiError.notFound('No pending registration found for this email');
    }

    const otp = generateNumericOtp(6);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.pendingRegistration.update({
      where: { id: pending.id },
      data: {
        otpHash: hashToken(otp),
        attempts: 0,
        expiresAt,
      },
    });

    await sendRegistrationOtpEmail(pending.email, pending.fullName, otp);

    return {
      email: pending.email,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      ...(env.NODE_ENV === 'development' && { devOtp: otp }),
    };
  }

  async googleAuth(input: GoogleAuthInput) {
    if (!env.GOOGLE_CLIENT_ID) {
      throw ApiError.internal('GOOGLE_CLIENT_ID is not configured on the server');
    }

    let googlePayload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: input.idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });
      googlePayload = ticket.getPayload();
    } catch {
      throw ApiError.unauthorized('Invalid or expired Google ID token');
    }

    if (!googlePayload || !googlePayload.email || !googlePayload.sub) {
      throw ApiError.unauthorized('Google account email could not be verified');
    }

    const email = googlePayload.email.toLowerCase();
    const googleId = googlePayload.sub;
    const fullName = googlePayload.name || email.split('@')[0];
    const avatarUrl = googlePayload.picture;

    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId }, { email }] },
      include: {
        studentProfile: { select: { id: true } },
        agency: { select: { id: true, name: true, slug: true, status: true } },
      },
    });

    let isNewUser = false;

    if (user) {
      if (user.status === UserStatus.SUSPENDED) {
        throw ApiError.forbidden('Your account has been suspended');
      }

      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId ?? googleId,
          avatarUrl: user.avatarUrl ?? avatarUrl,
          isEmailVerified: true,
          lastLoginAt: new Date(),
        },
        include: {
          studentProfile: { select: { id: true } },
          agency: { select: { id: true, name: true, slug: true, status: true } },
        },
      });
    } else {
      isNewUser = true;
      const role = input.role === Role.AGENCY ? Role.AGENCY : Role.STUDENT;

      if (role === Role.AGENCY && !input.agencyData) {
        throw ApiError.badRequest(
          'Agency details (agencyData) are required when registering as an agency'
        );
      }

      user = await prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            email,
            googleId,
            avatarUrl,
            fullName,
            phone: input.agencyData?.phone,
            role,
            status: UserStatus.ACTIVE,
            isEmailVerified: true,
            lastLoginAt: new Date(),
          },
        });

        if (role === Role.STUDENT) {
          await tx.studentProfile.create({
            data: {
              userId: createdUser.id,
              profilePictureUrl: avatarUrl,
            },
          });
        } else if (role === Role.AGENCY && input.agencyData) {
          const uniqueSlug = `${slugify(input.agencyData.agencyName)}-${Date.now().toString(36)}`;
          await tx.agency.create({
            data: {
              userId: createdUser.id,
              name: input.agencyData.agencyName,
              slug: uniqueSlug,
              registrationNumber: input.agencyData.registrationNumber,
              establishedYear: input.agencyData.establishedYear,
              email,
              phone: input.agencyData.phone,
              officeAddress: input.agencyData.officeAddress,
              city: input.agencyData.city,
              website: input.agencyData.website || undefined,
              supportedCountries: input.agencyData.supportedCountries ?? [],
              description: input.agencyData.description,
              logoUrl: avatarUrl,
              status: AgencyStatus.PENDING,
            },
          });
        }

        return tx.user.findUniqueOrThrow({
          where: { id: createdUser.id },
          include: {
            studentProfile: { select: { id: true } },
            agency: { select: { id: true, name: true, slug: true, status: true } },
          },
        });
      });
    }

    const tokens = await this.createSessionAndTokens(
      user.id,
      user.email,
      user.role,
      input.userAgent,
      input.ipAddress
    );

    if (isNewUser) {
      sendWelcomeEmail(user.email, user.fullName).catch(() => undefined);
    }

    return {
      isNewUser,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        role: user.role,
        status: user.status,
        isEmailVerified: user.isEmailVerified,
        studentId: user.studentProfile?.id ?? null,
        agency: user.agency ?? null,
      },
      tokens,
      redirectTo: '/',
    };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        agency: { select: { id: true, name: true, status: true } },
        studentProfile: { select: { id: true } },
      },
    });

    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw ApiError.forbidden('Your account has been suspended');
    }

    if (!user.passwordHash) {
      throw ApiError.badRequest(
        'This account uses Google Sign-In. Please continue with Google or reset your password.'
      );
    }

    const isPasswordValid = await comparePassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.createSessionAndTokens(
      user.id,
      user.email,
      user.role,
      input.userAgent,
      input.ipAddress
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        role: user.role,
        status: user.status,
        isEmailVerified: user.isEmailVerified,
        studentId: user.studentProfile?.id ?? null,
        agency: user.agency ?? null,
      },
      tokens,
      redirectTo: '/',
    };
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await prisma.session.updateMany({
        where: {
          userId,
          refreshTokenHash: hashToken(refreshToken),
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });
    } else {
      await prisma.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  async refreshToken(token: string) {
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    const session = await prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: true },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt < new Date() ||
      session.refreshTokenHash !== hashToken(token)
    ) {
      throw ApiError.unauthorized('Session is invalid or expired');
    }

    if (session.user.status === UserStatus.SUSPENDED) {
      throw ApiError.forbidden('Account is suspended');
    }

    const accessToken = signAccessToken({
      sub: session.user.id,
      email: session.user.email,
      role: session.user.role,
    });
    const newRefreshToken = signRefreshToken({
      sub: session.user.id,
      sessionId: session.id,
    });

    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: hashToken(newRefreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async verifyEmail(rawToken: string) {
    const tokenHash = hashToken(rawToken);
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
    });

    if (
      !record ||
      record.type !== TokenType.EMAIL_VERIFICATION ||
      record.usedAt !== null ||
      record.expiresAt < new Date()
    ) {
      throw ApiError.badRequest('Invalid or expired verification token');
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { isEmailVerified: true },
      }),
      prisma.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { sent: true };
    }

    const rawToken = generateRandomToken();
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawToken),
        type: TokenType.PASSWORD_RESET,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    await sendPasswordResetEmail(user.email, user.fullName, rawToken);

    return {
      sent: true,
      ...(env.NODE_ENV === 'development' && { resetToken: rawToken }),
    };
  }

  async resetPassword(rawToken: string, newPassword: string) {
    const tokenHash = hashToken(rawToken);
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { email: true, fullName: true } } },
    });

    if (
      !record ||
      record.type !== TokenType.PASSWORD_RESET ||
      record.usedAt !== null ||
      record.expiresAt < new Date()
    ) {
      throw ApiError.badRequest('Invalid or expired password reset token');
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    sendResetPasswordSuccessEmail(record.user.email, record.user.fullName).catch(
      () => undefined
    );
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    if (!user.passwordHash) {
      throw ApiError.badRequest(
        'No password set for this Google account. Use forgot-password to set one.'
      );
    }

    const valid = await comparePassword(currentPassword, user.passwordHash);
    if (!valid) {
      throw ApiError.badRequest('Current password is incorrect');
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        phone: true,
        role: true,
        status: true,
        isEmailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        studentProfile: true,
        agency: true,
      },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return user;
  }
}

export const authService = new AuthService();
