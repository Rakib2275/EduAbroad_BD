import { Prisma } from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../utils/auditLog';
import { extractProgramsFromWebsite } from '../../utils/universityScraper';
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

    const usePriorityMix =
      !filters.countryId && !filters.countryCode && !filters.search;

    if (!usePriorityMix) {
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

    const allUniversities = await prisma.university.findMany({
      where,
      orderBy: [{ qsRanking: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        country: { select: { name: true, code: true } },
      },
    });

    const TOP_COUNTRY_GROUPS: Array<{ key: string; match: string[] }> = [
      { key: 'USA', match: ['us', 'usa', 'united states', 'united states of america'] },
      { key: 'CANADA', match: ['ca', 'can', 'canada'] },
      { key: 'AUSTRALIA', match: ['au', 'aus', 'australia'] },
      { key: 'DENMARK', match: ['dk', 'dnk', 'denmark'] },
      { key: 'UK', match: ['gb', 'uk', 'gbr', 'united kingdom', 'great britain'] },
      { key: 'FINLAND', match: ['fi', 'fin', 'finland'] },
      { key: 'JAPAN', match: ['jp', 'jpn', 'japan'] },
      { key: 'CHINA', match: ['cn', 'chn', 'china'] },
    ];

    const getTopKey = (name?: string, code?: string): string | null => {
      const n = (name ?? '').trim().toLowerCase();
      const c = (code ?? '').trim().toLowerCase();
      for (const group of TOP_COUNTRY_GROUPS) {
        if (group.match.includes(n) || group.match.includes(c)) {
          return group.key;
        }
      }
      return null;
    };

    const topBuckets = new Map<string, typeof allUniversities>(
      TOP_COUNTRY_GROUPS.map((g) => [g.key, []])
    );
    const otherBuckets = new Map<string, typeof allUniversities>();

    for (const uni of allUniversities) {
      const topKey = getTopKey(uni.country?.name, uni.country?.code);
      if (topKey) {
        topBuckets.get(topKey)!.push(uni);
      } else {
        const otherKey = uni.country?.name || 'OTHER';
        if (!otherBuckets.has(otherKey)) {
          otherBuckets.set(otherKey, []);
        }
        otherBuckets.get(otherKey)!.push(uni);
      }
    }

    const ordered: typeof allUniversities = [];

    // Phase 1: Interleave top countries first (up to 6 rounds = ~48 mixed items)
    const INITIAL_TOP_ROUNDS = 6;
    for (let round = 0; round < INITIAL_TOP_ROUNDS; round++) {
      let addedInRound = false;
      for (const group of TOP_COUNTRY_GROUPS) {
        const bucket = topBuckets.get(group.key)!;
        if (bucket.length > 0) {
          ordered.push(bucket.shift()!);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
    }

    // Phase 2: Mix remaining countries with remaining top-country universities
    const otherQueues = Array.from(otherBuckets.values());
    const remainingTopQueues = TOP_COUNTRY_GROUPS.map((g) => topBuckets.get(g.key)!);

    let hasMore = true;
    while (hasMore) {
      hasMore = false;
      for (const q of otherQueues) {
        if (q.length > 0) {
          ordered.push(q.shift()!);
          hasMore = true;
        }
      }
      for (const q of remainingTopQueues) {
        if (q.length > 0) {
          ordered.push(q.shift()!);
          hasMore = true;
        }
      }
    }

    const total = ordered.length;
    const pageIds = ordered.slice(skip, skip + limit).map((u) => u.id);

    const pageRows =
      pageIds.length > 0
        ? await prisma.university.findMany({
            where: { id: { in: pageIds } },
            include: {
              country: { select: { id: true, name: true, code: true } },
              _count: { select: { programs: true } },
            },
          })
        : [];

    const rowById = new Map(pageRows.map((r) => [r.id, r]));
    const universities = pageIds
      .map((id) => rowById.get(id))
      .filter((u): u is NonNullable<typeof u> => Boolean(u));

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

  async syncUniversityPrograms(universityId: string, force = false) {
    const university = await prisma.university.findUnique({
      where: { id: universityId },
      include: {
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

    if (!force && university.programs.length > 0) {
      return {
        synced: false,
        cached: true,
        count: university.programs.length,
        programs: university.programs,
      };
    }

    if (!university.website) {
      throw ApiError.badRequest(
        'No official website URL is available for this university'
      );
    }

    const extracted = await extractProgramsFromWebsite(
      university.name,
      university.website
    );

    let descriptionUpdated = false;
    if (extracted.universityDescription && (!university.description || force)) {
      await prisma.university.update({
        where: { id: university.id },
        data: { description: extracted.universityDescription },
      });
      descriptionUpdated = true;
    }

    if (extracted.programs.length === 0) {
      return {
        synced: true,
        cached: false,
        count: 0,
        descriptionUpdated,
        programs: university.programs,
        message: descriptionUpdated
          ? 'Updated university description from official website.'
          : 'Could not automatically extract structured programs from the official website.',
      };
    }

    const createdPrograms = [];
    const fees: number[] = [];
    for (const item of extracted.programs) {
      if (item.tuitionFeeUsd > 0) {
        fees.push(item.tuitionFeeUsd);
      }
      const created = await prisma.universityProgram.create({
        data: {
          universityId: university.id,
          name: item.name,
          degreeLevel: item.degreeLevel,
          subjectArea: item.subjectArea,
          durationMonths: item.durationMonths,
          tuitionFeeUsd: item.tuitionFeeUsd,
          intakes: item.intakes,
          ...(item.scholarshipInfo && { scholarshipInfo: item.scholarshipInfo }),
          admissionRequirement: {
            create: {
              ...(item.minCgpa !== undefined && { minCgpa: item.minCgpa }),
              cgpaScale: item.cgpaScale ?? 4.0,
              ...(item.minIeltsOverall !== undefined && {
                minIeltsOverall: item.minIeltsOverall,
              }),
              ...(item.minToefl !== undefined && { minToefl: item.minToefl }),
              moiAccepted: item.moiAccepted ?? false,
              ...(item.maxStudyGapYears !== undefined && {
                maxStudyGapYears: item.maxStudyGapYears,
              }),
              requiredDocuments: item.requiredDocuments ?? [],
              ...(item.additionalNotes && { additionalNotes: item.additionalNotes }),
            },
          },
        },
        include: { admissionRequirement: true },
      });
      createdPrograms.push(created);
    }

    if (fees.length > 0 && university.tuitionMinUsd === null) {
      await prisma.university.update({
        where: { id: university.id },
        data: {
          tuitionMinUsd: Math.min(...fees),
          tuitionMaxUsd: Math.max(...fees),
        },
      });
    }

    return {
      synced: true,
      cached: false,
      count: createdPrograms.length,
      programs: createdPrograms,
    };
  }
}

export const universityService = new UniversityService();
