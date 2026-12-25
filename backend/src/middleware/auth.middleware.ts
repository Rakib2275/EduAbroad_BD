import { Request, Response, NextFunction } from 'express';
import { UserStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { ApiError } from '../utils/apiError';
import { verifyAccessToken } from '../utils/jwt';
import { asyncHandler } from '../utils/asyncHandler';

export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Access token is missing');
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired access token');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        studentProfile: { select: { id: true } },
        agency: { select: { id: true, status: true } },
      },
    });

    if (!user) {
      throw ApiError.unauthorized('User account no longer exists');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw ApiError.forbidden('Your account has been suspended. Please contact support.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      studentId: user.studentProfile?.id,
      agencyId: user.agency?.id,
      agencyStatus: user.agency?.status,
    };

    next();
  }
);
