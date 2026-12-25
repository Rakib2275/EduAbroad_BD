import { Prisma } from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../utils/auditLog';
import {
  UniversityFilterQuery,
  CreateUniversityInput,
  UpdateUniversityInput,
} from './university.interface';

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export class UniversityService {
  async listUniversities(filters: UniversityFilterQuery) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;
    const skip = (page - 1) * limit;

    const where: Prisma.UniversityWhereInput = {
      isActive: true,
      ...(filters.countryId && { countryId: filters.countryId }),
      ...(filters.countryCode && {
        country: { code: filters.countryCode.toUpperCase() },
      }),
      ...(filters.maxTuitionUsd !== undefined && {
        tuitionMinUsd: { lte: filters.maxTuitionUsd },
      }),
      ...(filters.maxRanking !== undefined && {
        qsRanking: { lte: filters.maxRanking },
      }),
      ...(filters.scholarshipAvailable !== undefined && {
        scholarshipAvailable: filters.scholarshipAvailable,
      }),
      ...(filters.degreeLevel && {
        programs: { some: { degreeLevel: filters.degreeLevel, isActive: true } },
      }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { city: { contains: filters.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [universities, total] = await Promise.all([
      prisma.university.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ qsRanking: 'asc' }, { name: 'asc' }],
        include: {
          country: { select: { id: true, name: true, code: true } },
          _count: { select: { programs: true } },
        },
      }),
      prisma.university.count({ where }),
    ]);

    return {
      universities,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUniversityById(id: string) {
    const university = await prisma.university.findUnique({
      where: { id },
      include: {
        country: true,
        programs: {
          where: { isActive: true },
          include: { admissionRequirement: true },
          orderBy: { name: 'asc' },
        },
      },
    });

    if (!university) {
      throw ApiError.notFound('University not found');
    }

    return university;
  }

  async createUniversity(adminId: string, input: CreateUniversityInput) {
    const country = await prisma.country.findUnique({
      where: { id: input.countryId },
    });
    if (!country) {
      throw ApiError.notFound('Country not found');
    }

    const slug = `${slugify(input.name)}-${Date.now().toString(36)}`;
    const university = await prisma.university.create({
      data: {
        ...input,
        website: input.website || undefined,
        slug,
      },
      include: { country: true },
    });

    await createAuditLog({
      adminId,
      action: 'CREATE_UNIVERSITY',
      targetType: 'University',
      targetId: university.id,
      details: { name: university.name, countryId: university.countryId },
    });

    return university;
  }

  async updateUniversity(
    adminId: string,
    id: string,
    input: UpdateUniversityInput
  ) {
    const existing = await prisma.university.findUnique({ where: { id } });
    if (!existing) {
      throw ApiError.notFound('University not found');
    }

    const updated = await prisma.university.update({
      where: { id },
      data: {
        ...input,
        ...(input.website === '' && { website: null }),
      },
      include: { country: true },
    });

    await createAuditLog({
      adminId,
      action: 'UPDATE_UNIVERSITY',
      targetType: 'University',
      targetId: id,
      details: { name: updated.name },
    });

    return updated;
  }

  async deleteUniversity(adminId: string, id: string) {
    const existing = await prisma.university.findUnique({ where: { id } });
    if (!existing) {
      throw ApiError.notFound('University not found');
    }

    await prisma.university.delete({ where: { id } });

    await createAuditLog({
      adminId,
      action: 'DELETE_UNIVERSITY',
      targetType: 'University',
      targetId: id,
      details: { name: existing.name },
    });
  }
}

export const universityService = new UniversityService();
