import { Role, UserStatus, AgencyStatus } from '@prisma/client';

declare global {
  namespace Express {
    interface UserContext {
      id: string;
      email: string;
      fullName: string;
      role: Role;
      status: UserStatus;
      studentId?: string;
      agencyId?: string;
      agencyStatus?: AgencyStatus;
    }

    interface Request {
      user?: UserContext;
    }
  }
}

export {};
