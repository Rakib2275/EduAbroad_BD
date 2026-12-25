import { Request, Response, NextFunction } from 'express';
import { Role, AgencyStatus } from '@prisma/client';
import { ApiError } from '../utils/apiError';

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Access denied. Required role(s): ${allowedRoles.join(', ')}`
        )
      );
    }

    next();
  };
};

export const requireApprovedAgency = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (!req.user || req.user.role !== Role.AGENCY) {
    return next(ApiError.forbidden('Agency access required'));
  }

  if (req.user.agencyStatus !== AgencyStatus.APPROVED) {
    return next(
      ApiError.forbidden(
        `Agency account is currently ${req.user.agencyStatus ?? 'PENDING'}. Admin approval is required.`
      )
    );
  }

  next();
};
