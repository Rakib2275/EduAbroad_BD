import { AgencyStatus, ApplicationStatus, ReviewStatus, Role, UserStatus } from '@prisma/client';

export interface AdminUserFilter {
  role?: Role;
  status?: UserStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdminAgencyFilter {
  status?: AgencyStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdminApplicationFilter {
  status?: ApplicationStatus;
  page?: number;
  limit?: number;
}

export interface AdminReviewFilter {
  status?: ReviewStatus;
  page?: number;
  limit?: number;
}
