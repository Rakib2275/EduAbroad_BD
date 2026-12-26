import { Role, UserStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { hashPassword } from './hash';

export const ensureSuperAdmin = async (): Promise<void> => {
  const existing = await prisma.user.findUnique({
    where: { email: env.SUPER_ADMIN_EMAIL },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      status: true,
      isEmailVerified: true,
      createdAt: true,
    },
  });

  if (existing) {
    console.log(`ℹ️ Super Admin already created (${existing.email})`);
    return;
  }

  const passwordHash = await hashPassword(env.SUPER_ADMIN_PASSWORD);

  const created = await prisma.user.create({
    data: {
      email: env.SUPER_ADMIN_EMAIL,
      passwordHash,
      fullName: env.SUPER_ADMIN_NAME,
      phone: '+8801700000000',
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      status: true,
      isEmailVerified: true,
      createdAt: true,
    },
  });

  console.log('✅ Super Admin created:');
  console.log(JSON.stringify(created, null, 2));
};
