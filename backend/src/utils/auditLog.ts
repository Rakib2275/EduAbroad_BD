import { Prisma } from '@prisma/client';
import { prisma } from '../config/db';

interface AuditLogInput {
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export const createAuditLog = async (input: AuditLogInput): Promise<void> => {
  await prisma.auditLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      details: input.details ? (input.details as Prisma.InputJsonValue) : undefined,
      ipAddress: input.ipAddress,
    },
  });
};
