import { Prisma } from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../utils/auditLog';
import {
  ProgramFilterQuery,
  CreateProgramInput,
  UpdateProgramInput,
} from './program.interface';

export class ProgramService {
  async listPrograms(filters: ProgramFilterQuery) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;
    const skip = (page - 1) * limit;

    const where: Prisma.UniversityProgramWhereInput = {
      isActive: true,
      ...(filters.universityId && { universityId: filters.universityId }),
      ...(filters.degreeLevel && { degreeLevel: filters.degreeLevel }),
      ...(filters.subjectArea && {
        subjectArea: { contains: filters.subjectArea, mode: 'insensitive' },
      }),
      ...(filters.maxTuitionUsd !== undefined && {
        tuitionFeeUsd: { lte: filters.maxTuitionUsd },
      }),
      ...(filters.countryId && {
        university: { countryId: filters.countryId, isActive: true },
      }),
      ...((filters.maxCgpa !== undefined || filters.maxIelts !== undefined) && {
        admissionRequirement: {
          ...(filters.maxCgpa !== undefined && {
            OR: [{ minCgpa: null }, { minCgpa: { lte: filters.maxCgpa } }],
          }),
          ...(filters.maxIelts !== undefined && {
            OR: [
              { minIeltsOverall: null },
              { minIeltsOverall: { lte: filters.maxIelts } },
            ],
          }),
        },
      }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { subjectArea: { contains: filters.search, mode: 'insensitive' } },
          {
            university: {
              name: { contains: filters.search, mode: 'insensitive' },
            },
          },
        ],
      }),
    };

    const [programs, total] = await Promise.all([
      prisma.universityProgram.findMany({
        where,
        skip,
        take: limit,
        orderBy: { tuitionFeeUsd: 'asc' },
        include: {
          university: {
            select: {
              id: true,
              name: true,
              slug: true,
              city: true,
              qsRanking: true,
              country: { select: { id: true, name: true, code: true } },
            },
          },
          admissionRequirement: true,
        },
      }),
      prisma.universityProgram.count({ where }),
    ]);

    return {
      programs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getProgramById(id: string) {
    const program = await prisma.universityProgram.findUnique({
      where: { id },
      include: {
        university: {
          include: { country: true },
        },
        admissionRequirement: true,
      },
    });

    if (!program) {
      throw ApiError.notFound('Program not found');
    }

    return program;
  }

  async createProgram(
    adminId: string,
    universityId: string,
    input: CreateProgramInput
  ) {
    const university = await prisma.university.findUnique({
      where: { id: universityId },
    });
    if (!university) {
      throw ApiError.notFound('University not found');
    }

    const { admissionRequirement, ...programData } = input;

    const program = await prisma.universityProgram.create({
      data: {
        ...programData,
        universityId,
        ...(admissionRequirement && {
          admissionRequirement: {
            create: admissionRequirement,
          },
        }),
      },
      include: {
        admissionRequirement: true,
      },
    });

    await createAuditLog({
      adminId,
      action: 'CREATE_PROGRAM',
      targetType: 'UniversityProgram',
      targetId: program.id,
      details: { universityId, name: program.name },
    });

    return program;
  }

  async updateProgram(adminId: string, id: string, input: UpdateProgramInput) {
    const existing = await prisma.universityProgram.findUnique({
      where: { id },
      include: { admissionRequirement: true },
    });
    if (!existing) {
      throw ApiError.notFound('Program not found');
    }

    const { admissionRequirement, ...programData } = input;

    const updated = await prisma.universityProgram.update({
      where: { id },
      data: {
        ...programData,
        ...(admissionRequirement && {
          admissionRequirement: existing.admissionRequirement
            ? { update: admissionRequirement }
            : { create: admissionRequirement },
        }),
      },
      include: { admissionRequirement: true },
    });

    await createAuditLog({
      adminId,
      action: 'UPDATE_PROGRAM',
      targetType: 'UniversityProgram',
      targetId: id,
      details: { name: updated.name },
    });

    return updated;
  }

  async deleteProgram(adminId: string, id: string) {
    const existing = await prisma.universityProgram.findUnique({ where: { id } });
    if (!existing) {
      throw ApiError.notFound('Program not found');
    }

    await prisma.universityProgram.delete({ where: { id } });

    await createAuditLog({
      adminId,
      action: 'DELETE_PROGRAM',
      targetType: 'UniversityProgram',
      targetId: id,
      details: { name: existing.name },
    });
  }
}

export const programService = new ProgramService();
