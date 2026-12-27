import { Readable } from 'stream';
import csvParser from 'csv-parser';
import {
  AgencyStatus,
  ApplicationStatus,
  DegreeLevel,
  NotificationType,
  Prisma,
  ReviewStatus,
  Role,
  UserStatus,
} from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../utils/auditLog';
import { reviewService } from '../review/review.service';
import {
  AdminUserFilter,
  AdminAgencyFilter,
  AdminApplicationFilter,
  AdminReviewFilter,
} from './admin.interface';

export class AdminService {
  async getDashboardKpis() {
    const [
      totalUsers,
      totalStudents,
      totalAgencies,
      pendingAgencies,
      approvedAgencies,
      totalCountries,
      totalUniversities,
      totalPrograms,
      totalApplications,
      acceptedApplications,
      totalAiRuns,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: Role.STUDENT } }),
      prisma.agency.count(),
      prisma.agency.count({ where: { status: AgencyStatus.PENDING } }),
      prisma.agency.count({ where: { status: AgencyStatus.APPROVED } }),
      prisma.country.count({ where: { isActive: true } }),
      prisma.university.count({ where: { isActive: true } }),
      prisma.universityProgram.count({ where: { isActive: true } }),
      prisma.application.count(),
      prisma.application.count({ where: { status: ApplicationStatus.ACCEPTED } }),
      prisma.aIRecommendation.count(),
    ]);

    return {
      users: { total: totalUsers, students: totalStudents },
      agencies: {
        total: totalAgencies,
        pending: pendingAgencies,
        approved: approvedAgencies,
      },
      catalog: {
        countries: totalCountries,
        universities: totalUniversities,
        programs: totalPrograms,
      },
      applications: {
        total: totalApplications,
        accepted: acceptedApplications,
      },
      aiRecommendationsCount: totalAiRuns,
    };
  }

  async listUsers(filters: AdminUserFilter) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      ...(filters.role && { role: filters.role }),
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        OR: [
          { fullName: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          status: true,
          isEmailVerified: true,
          lastLoginAt: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async toggleSuspendUser(
    adminId: string,
    targetUserId: string,
    suspend: boolean,
    reason?: string,
    ipAddress?: string
  ) {
    if (adminId === targetUserId) {
      throw ApiError.badRequest('You cannot suspend your own admin account');
    }

    const user = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const newStatus = suspend ? UserStatus.SUSPENDED : UserStatus.ACTIVE;

    const updated = await prisma.user.update({
      where: { id: targetUserId },
      data: { status: newStatus },
      select: { id: true, email: true, fullName: true, role: true, status: true },
    });

    await createAuditLog({
      adminId,
      action: suspend ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
      targetType: 'User',
      targetId: targetUserId,
      details: { reason, newStatus },
      ipAddress,
    });

    return updated;
  }

  async listAgencies(filters: AdminAgencyFilter) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.AgencyWhereInput = {
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { city: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [agencies, total] = await Promise.all([
      prisma.agency.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, fullName: true, email: true, status: true } },
          documents: true,
          services: true,
          _count: { select: { applications: true, documents: true } },
        },
      }),
      prisma.agency.count({ where }),
    ]);

    return {
      agencies,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async approveAgency(adminId: string, agencyId: string, ipAddress?: string) {
    const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
    if (!agency) {
      throw ApiError.notFound('Agency not found');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.agency.update({
        where: { id: agencyId },
        data: {
          status: AgencyStatus.APPROVED,
          approvedAt: new Date(),
          rejectionReason: null,
        },
      });

      await tx.notification.create({
        data: {
          userId: agency.userId,
          type: NotificationType.AGENCY_STATUS,
          title: 'Agency Approved!',
          message: `${agency.name} has been approved and is now live on EduAbroad BD.`,
          metadata: { agencyId },
        },
      });

      return res;
    });

    await createAuditLog({
      adminId,
      action: 'APPROVE_AGENCY',
      targetType: 'Agency',
      targetId: agencyId,
      details: { name: agency.name },
      ipAddress,
    });

    return updated;
  }

  async rejectAgency(
    adminId: string,
    agencyId: string,
    reason: string,
    ipAddress?: string
  ) {
    const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
    if (!agency) {
      throw ApiError.notFound('Agency not found');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.agency.update({
        where: { id: agencyId },
        data: {
          status: AgencyStatus.REJECTED,
          rejectionReason: reason,
        },
      });

      await tx.notification.create({
        data: {
          userId: agency.userId,
          type: NotificationType.AGENCY_STATUS,
          title: 'Agency Registration Rejected',
          message: `Your agency registration was rejected. Reason: ${reason}`,
          metadata: { agencyId, reason },
        },
      });

      return res;
    });

    await createAuditLog({
      adminId,
      action: 'REJECT_AGENCY',
      targetType: 'Agency',
      targetId: agencyId,
      details: { name: agency.name, reason },
      ipAddress,
    });

    return updated;
  }

  async suspendAgency(
    adminId: string,
    agencyId: string,
    reason?: string,
    ipAddress?: string
  ) {
    const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
    if (!agency) {
      throw ApiError.notFound('Agency not found');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.agency.update({
        where: { id: agencyId },
        data: {
          status: AgencyStatus.SUSPENDED,
          rejectionReason: reason,
        },
      });

      await tx.notification.create({
        data: {
          userId: agency.userId,
          type: NotificationType.AGENCY_STATUS,
          title: 'Agency Account Suspended',
          message: reason
            ? `Your agency has been suspended. Reason: ${reason}`
            : 'Your agency has been suspended by an administrator.',
          metadata: { agencyId, reason },
        },
      });

      return res;
    });

    await createAuditLog({
      adminId,
      action: 'SUSPEND_AGENCY',
      targetType: 'Agency',
      targetId: agencyId,
      details: { name: agency.name, reason },
      ipAddress,
    });

    return updated;
  }

  async listAllApplications(filters: AdminApplicationFilter) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = filters.status ? { status: filters.status } : {};

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { submittedAt: 'desc' },
        include: {
          student: {
            select: { user: { select: { fullName: true, email: true } } },
          },
          agency: { select: { id: true, name: true } },
          country: { select: { id: true, name: true, code: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    return {
      applications,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async listAllReviews(filters: AdminReviewFilter) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = filters.status ? { status: filters.status } : {};

    const [reviews, total] = await Promise.all([
      prisma.agencyReview.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          agency: { select: { id: true, name: true } },
          student: { select: { user: { select: { fullName: true, email: true } } } },
        },
      }),
      prisma.agencyReview.count({ where }),
    ]);

    return {
      reviews,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async moderateReview(
    adminId: string,
    reviewId: string,
    status: ReviewStatus,
    reason?: string,
    ipAddress?: string
  ) {
    const review = await prisma.agencyReview.findUnique({
      where: { id: reviewId },
    });
    if (!review) {
      throw ApiError.notFound('Review not found');
    }

    const updated = await prisma.agencyReview.update({
      where: { id: reviewId },
      data: {
        status,
        moderationReason: reason,
      },
    });

    await reviewService.recalculateAgencyRating(review.agencyId);

    await createAuditLog({
      adminId,
      action: 'MODERATE_REVIEW',
      targetType: 'AgencyReview',
      targetId: reviewId,
      details: { status, reason },
      ipAddress,
    });

    return updated;
  }

  async getAuditLogs(page = 1, limit = 30) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: { select: { id: true, fullName: true, email: true } },
        },
      }),
      prisma.auditLog.count(),
    ]);

    return {
      logs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getPlatformReports() {
    const [appsByStatus, appsByCountry, topAgencies] = await Promise.all([
      prisma.application.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      prisma.application.groupBy({
        by: ['countryId'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      prisma.agency.findMany({
        where: { status: AgencyStatus.APPROVED },
        orderBy: [{ averageRating: 'desc' }, { totalReviews: 'desc' }],
        take: 10,
        select: {
          id: true,
          name: true,
          city: true,
          averageRating: true,
          totalReviews: true,
          _count: { select: { applications: true } },
        },
      }),
    ]);

    return {
      generatedAt: new Date().toISOString(),
      applicationsByStatus: appsByStatus,
      applicationsByCountry: appsByCountry,
      topAgencies,
    };
  }

  async importUniversitiesFromCsv(
    adminId: string,
    fileBuffer: Buffer,
    ipAddress?: string
  ) {
    const rawRows: Record<string, string>[] = await new Promise((resolve, reject) => {
      const results: Record<string, string>[] = [];
      Readable.from(fileBuffer)
        .pipe(
          csvParser({
            mapHeaders: ({ header }) =>
              header
                .replace(/^\uFEFF/, '')
                .trim()
                .toLowerCase()
                .replace(/[\s_-]+/g, ''),
          })
        )
        .on('data', (row) => results.push(row))
        .on('end', () => resolve(results))
        .on('error', (err) => reject(err));
    });

    if (!rawRows.length) {
      throw ApiError.badRequest('CSV file is empty or has no data rows');
    }

    const pick = (row: Record<string, string>, keys: string[]): string | undefined => {
      for (const k of keys) {
        const val = row[k]?.trim();
        if (val) return val;
      }
      return undefined;
    };

    const parseIntOpt = (val?: string): number | undefined => {
      if (!val) return undefined;
      const cleaned = val.replace(/[^0-9-]/g, '');
      if (!cleaned) return undefined;
      const num = Number.parseInt(cleaned, 10);
      return Number.isFinite(num) ? num : undefined;
    };

    const parseFloatOpt = (val?: string): number | undefined => {
      if (!val) return undefined;
      const cleaned = val.replace(/[^0-9.-]/g, '');
      if (!cleaned) return undefined;
      const num = Number.parseFloat(cleaned);
      return Number.isFinite(num) ? num : undefined;
    };

    const parseBoolOpt = (val?: string): boolean | undefined => {
      if (!val) return undefined;
      const lower = val.toLowerCase();
      if (['true', '1', 'yes', 'public'].includes(lower)) return true;
      if (['false', '0', 'no', 'private'].includes(lower)) return false;
      return undefined;
    };

    const slugify = (text: string): string =>
      text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    const existingCountries = await prisma.country.findMany();
    const countryById = new Map(existingCountries.map((c) => [c.id, c]));
    const countryByName = new Map(
      existingCountries.map((c) => [c.name.toLowerCase(), c])
    );
    const countryByCode = new Map(
      existingCountries.map((c) => [c.code.toUpperCase(), c])
    );

    const resolveCountryId = async (
      row: Record<string, string>
    ): Promise<string> => {
      const explicitId = pick(row, ['countryid']);
      if (explicitId && countryById.has(explicitId)) {
        return explicitId;
      }

      const codeRaw = pick(row, ['countrycode', 'code']);
      if (codeRaw && countryByCode.has(codeRaw.toUpperCase())) {
        return countryByCode.get(codeRaw.toUpperCase())!.id;
      }

      const nameRaw = pick(row, ['country', 'countryname', 'nation']) || 'International';
      const existingByName = countryByName.get(nameRaw.toLowerCase());
      if (existingByName) {
        return existingByName.id;
      }

      let candidateCode = (codeRaw || nameRaw.replace(/[^a-zA-Z]/g, '').slice(0, 3) || 'INT').toUpperCase();
      if (candidateCode.length < 2) candidateCode = 'INT';
      let suffix = 1;
      let uniqueCode = candidateCode;
      while (countryByCode.has(uniqueCode)) {
        uniqueCode = `${candidateCode.slice(0, 3)}${suffix++}`;
      }

      const created = await prisma.country.create({
        data: {
          name: nameRaw,
          code: uniqueCode,
          currency: 'USD',
          isActive: true,
        },
      });
      countryById.set(created.id, created);
      countryByName.set(created.name.toLowerCase(), created);
      countryByCode.set(created.code.toUpperCase(), created);
      return created.id;
    };

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const row of rawRows) {
      const name = pick(row, [
        'name',
        'university',
        'universityname',
        'institution',
        'institutionname',
        'title',
      ]);

      if (!name) {
        skippedCount++;
        continue;
      }

      const slug = slugify(name);
      if (!slug) {
        skippedCount++;
        continue;
      }

      const countryId = await resolveCountryId(row);
      const city = pick(row, ['city', 'location', 'town', 'state']) ?? '';
      const qsRanking = parseIntOpt(
        pick(row, ['qsranking', 'qsrank', 'qs', 'ranking', 'rank', 'worldrank'])
      );
      const timesRanking = parseIntOpt(pick(row, ['timesranking', 'timesrank']));
      const tuitionMinUsd = parseIntOpt(
        pick(row, ['tuitionminusd', 'tuitionmin', 'mintuition', 'tuition', 'tuitionfee', 'fee'])
      );
      const tuitionMaxUsd = parseIntOpt(
        pick(row, ['tuitionmaxusd', 'tuitionmax', 'maxtuition'])
      );
      const acceptanceRate = parseFloatOpt(pick(row, ['acceptancerate', 'acceptance']));
      const isPublic = parseBoolOpt(pick(row, ['ispublic', 'public', 'type']));
      const website = pick(row, ['website', 'web', 'url', 'link']);
      const logoUrl = pick(row, [
        'logourl',
        'imageurl',
        'image',
        'picture',
        'photo',
        'thumbnail',
        'banner',
        'coverimage',
      ]);
      const description = pick(row, ['description', 'about', 'overview', 'summary']);
      const scholarshipAvailable = parseBoolOpt(
        pick(row, ['scholarshipavailable', 'scholarship', 'scholarships'])
      );

      const existing = await prisma.university.findUnique({ where: { slug } });

      if (existing) {
        await prisma.university.update({
          where: { id: existing.id },
          data: {
            countryId,
            name,
            ...(city && { city }),
            ...(qsRanking !== undefined && { qsRanking }),
            ...(timesRanking !== undefined && { timesRanking }),
            ...(tuitionMinUsd !== undefined && { tuitionMinUsd }),
            ...(tuitionMaxUsd !== undefined && { tuitionMaxUsd }),
            ...(acceptanceRate !== undefined && { acceptanceRate }),
            ...(isPublic !== undefined && { isPublic }),
            ...(website && { website }),
            ...(logoUrl && { logoUrl }),
            ...(description && { description }),
            ...(scholarshipAvailable !== undefined && { scholarshipAvailable }),
          },
        });
        updatedCount++;
      } else {
        await prisma.university.create({
          data: {
            countryId,
            name,
            slug,
            city,
            ...(qsRanking !== undefined && { qsRanking }),
            ...(timesRanking !== undefined && { timesRanking }),
            ...(tuitionMinUsd !== undefined && { tuitionMinUsd }),
            ...(tuitionMaxUsd !== undefined && { tuitionMaxUsd }),
            ...(acceptanceRate !== undefined && { acceptanceRate }),
            ...(isPublic !== undefined && { isPublic }),
            ...(website && { website }),
            ...(logoUrl && { logoUrl }),
            ...(description && { description }),
            ...(scholarshipAvailable !== undefined && { scholarshipAvailable }),
            isActive: true,
          },
        });
        createdCount++;
      }
    }

    await createAuditLog({
      adminId,
      action: 'IMPORT_UNIVERSITIES_CSV',
      targetType: 'University',
      targetId: 'BULK_CSV',
      details: {
        totalRows: rawRows.length,
        createdCount,
        updatedCount,
        skippedCount,
      },
      ipAddress,
    });

    return {
      totalRows: rawRows.length,
      createdCount,
      updatedCount,
      skippedCount,
    };
  }

  async importProgramsFromCsv(
    adminId: string,
    fileBuffer: Buffer,
    ipAddress?: string
  ) {
    const rawRows: Record<string, string>[] = await new Promise((resolve, reject) => {
      const results: Record<string, string>[] = [];
      Readable.from(fileBuffer)
        .pipe(
          csvParser({
            mapHeaders: ({ header }) =>
              header
                .replace(/^\uFEFF/, '')
                .trim()
                .toLowerCase()
                .replace(/[\s_-]+/g, ''),
          })
        )
        .on('data', (row) => results.push(row))
        .on('end', () => resolve(results))
        .on('error', (err) => reject(err));
    });

    if (!rawRows.length) {
      throw ApiError.badRequest('CSV file is empty or has no data rows');
    }

    const pick = (row: Record<string, string>, keys: string[]): string | undefined => {
      for (const k of keys) {
        const val = row[k]?.trim();
        if (val) return val;
      }
      return undefined;
    };

    const parseIntOpt = (val?: string): number | undefined => {
      if (!val) return undefined;
      const cleaned = val.replace(/[^0-9-]/g, '');
      if (!cleaned) return undefined;
      const num = Number.parseInt(cleaned, 10);
      return Number.isFinite(num) ? num : undefined;
    };

    const parseFloatOpt = (val?: string): number | undefined => {
      if (!val) return undefined;
      const cleaned = val.replace(/[^0-9.-]/g, '');
      if (!cleaned) return undefined;
      const num = Number.parseFloat(cleaned);
      return Number.isFinite(num) ? num : undefined;
    };

    const parseBoolOpt = (val?: string): boolean | undefined => {
      if (!val) return undefined;
      const lower = val.toLowerCase();
      if (['true', '1', 'yes'].includes(lower)) return true;
      if (['false', '0', 'no'].includes(lower)) return false;
      return undefined;
    };

    const parseDegree = (val?: string): DegreeLevel => {
      const lower = (val ?? '').toLowerCase();
      if (lower.includes('phd') || lower.includes('doc')) return DegreeLevel.PHD;
      if (lower.includes('diploma') || lower.includes('assoc')) return DegreeLevel.DIPLOMA;
      if (lower.includes('bach') || lower.includes('bsc') || lower === 'bs' || lower === 'ba') {
        return DegreeLevel.BACHELOR;
      }
      return DegreeLevel.MASTER;
    };

    const slugify = (text: string): string =>
      text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    let createdCount = 0;
    let skippedCount = 0;

    for (const row of rawRows) {
      const uniName = pick(row, ['university', 'universityname', 'institution', 'institutionname']);
      const programName = pick(row, ['program', 'programname', 'name', 'course', 'title']);

      if (!uniName || !programName) {
        skippedCount++;
        continue;
      }

      const uniSlug = slugify(uniName);
      const university =
        (uniSlug
          ? await prisma.university.findUnique({ where: { slug: uniSlug } })
          : null) ??
        (await prisma.university.findFirst({
          where: { name: { equals: uniName, mode: 'insensitive' } },
        }));

      if (!university) {
        skippedCount++;
        continue;
      }

      const degreeLevel = parseDegree(pick(row, ['degreelevel', 'degree', 'level']));
      const subjectArea = pick(row, ['subjectarea', 'subject', 'field', 'department']) ?? 'General';
      const defaultDuration =
        degreeLevel === DegreeLevel.BACHELOR ? 48 : degreeLevel === DegreeLevel.PHD ? 36 : 24;
      const durationMonths =
        parseIntOpt(pick(row, ['durationmonths', 'duration', 'months'])) ?? defaultDuration;
      const tuitionFeeUsd =
        parseIntOpt(pick(row, ['tuitionfeeusd', 'tuition', 'tuitionfee', 'fee'])) ?? 0;
      const applicationFeeUsd = parseIntOpt(pick(row, ['applicationfeeusd', 'applicationfee']));
      const intakesRaw = pick(row, ['intakes', 'intake']);
      const intakes = intakesRaw
        ? intakesRaw.split(/[;,|]/).map((s) => s.trim()).filter(Boolean)
        : ['September', 'January'];
      const scholarshipInfo = pick(row, ['scholarshipinfo', 'scholarship']);

      const minCgpa = parseFloatOpt(pick(row, ['mincgpa', 'cgpa', 'gpa']));
      const cgpaScale = parseFloatOpt(pick(row, ['cgpascale', 'scale'])) ?? 4.0;
      const minIeltsOverall = parseFloatOpt(pick(row, ['minieltsoverall', 'ielts', 'minielts']));
      const minIeltsBand = parseFloatOpt(pick(row, ['minieltsband', 'ieltsband']));
      const minToefl = parseIntOpt(pick(row, ['mintoefl', 'toefl']));
      const minPte = parseIntOpt(pick(row, ['minpte', 'pte']));
      const minDuolingo = parseIntOpt(pick(row, ['minduolingo', 'duolingo']));
      const moiAccepted = parseBoolOpt(pick(row, ['moiaccepted', 'moi'])) ?? false;
      const maxStudyGapYears = parseFloatOpt(pick(row, ['maxstudygapyears', 'studygap', 'gap']));
      const minWorkExpYears = parseFloatOpt(pick(row, ['minworkexpyears', 'workexp'])) ?? 0;
      const greRequired = parseBoolOpt(pick(row, ['grerequired', 'gre'])) ?? false;
      const minGre = parseIntOpt(pick(row, ['mingre']));
      const gmatRequired = parseBoolOpt(pick(row, ['gmatrequired', 'gmat'])) ?? false;
      const minGmat = parseIntOpt(pick(row, ['mingmat']));
      const docsRaw = pick(row, ['requireddocuments', 'documents']);
      const requiredDocuments = docsRaw
        ? docsRaw.split(/[;,|]/).map((s) => s.trim()).filter(Boolean)
        : [];
      const additionalNotes = pick(row, ['additionalnotes', 'notes']);

      await prisma.universityProgram.create({
        data: {
          universityId: university.id,
          name: programName,
          degreeLevel,
          subjectArea,
          durationMonths,
          tuitionFeeUsd,
          ...(applicationFeeUsd !== undefined && { applicationFeeUsd }),
          intakes,
          ...(scholarshipInfo && { scholarshipInfo }),
          admissionRequirement: {
            create: {
              ...(minCgpa !== undefined && { minCgpa }),
              cgpaScale,
              ...(minIeltsOverall !== undefined && { minIeltsOverall }),
              ...(minIeltsBand !== undefined && { minIeltsBand }),
              ...(minToefl !== undefined && { minToefl }),
              ...(minPte !== undefined && { minPte }),
              ...(minDuolingo !== undefined && { minDuolingo }),
              moiAccepted,
              ...(maxStudyGapYears !== undefined && { maxStudyGapYears }),
              minWorkExpYears,
              greRequired,
              ...(minGre !== undefined && { minGre }),
              gmatRequired,
              ...(minGmat !== undefined && { minGmat }),
              requiredDocuments,
              ...(additionalNotes && { additionalNotes }),
            },
          },
        },
      });
      createdCount++;
    }

    await createAuditLog({
      adminId,
      action: 'IMPORT_PROGRAMS_CSV',
      targetType: 'UniversityProgram',
      targetId: 'BULK_CSV',
      details: {
        totalRows: rawRows.length,
        createdCount,
        skippedCount,
      },
      ipAddress,
    });

    return {
      totalRows: rawRows.length,
      createdCount,
      skippedCount,
    };
  }

  async importCountriesFromCsv(
    adminId: string,
    fileBuffer: Buffer,
    ipAddress?: string
  ) {
    const rawRows: Record<string, string>[] = await new Promise((resolve, reject) => {
      const results: Record<string, string>[] = [];
      Readable.from(fileBuffer)
        .pipe(
          csvParser({
            mapHeaders: ({ header }) =>
              header
                .replace(/^\uFEFF/, '')
                .trim()
                .toLowerCase()
                .replace(/[\s_-]+/g, ''),
          })
        )
        .on('data', (row) => results.push(row))
        .on('end', () => resolve(results))
        .on('error', (err) => reject(err));
    });

    if (!rawRows.length) {
      throw ApiError.badRequest('CSV file is empty or has no data rows');
    }

    const pick = (row: Record<string, string>, keys: string[]): string | undefined => {
      for (const k of keys) {
        const val = row[k]?.trim();
        if (val) return val;
      }
      return undefined;
    };

    const parseIntOpt = (val?: string): number | undefined => {
      if (!val) return undefined;
      const cleaned = val.replace(/[^0-9-]/g, '');
      if (!cleaned) return undefined;
      const num = Number.parseInt(cleaned, 10);
      return Number.isFinite(num) ? num : undefined;
    };

    const parseFloatOpt = (val?: string): number | undefined => {
      if (!val) return undefined;
      const cleaned = val.replace(/[^0-9.-]/g, '');
      if (!cleaned) return undefined;
      const num = Number.parseFloat(cleaned);
      return Number.isFinite(num) ? num : undefined;
    };

    const parseBoolOpt = (val?: string): boolean | undefined => {
      if (!val) return undefined;
      const lower = val.toLowerCase();
      if (['true', '1', 'yes'].includes(lower)) return true;
      if (['false', '0', 'no'].includes(lower)) return false;
      return undefined;
    };

    const existingCountries = await prisma.country.findMany();
    const byName = new Map(existingCountries.map((c) => [c.name.toLowerCase(), c]));
    const byCode = new Map(existingCountries.map((c) => [c.code.toUpperCase(), c]));

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const row of rawRows) {
      const name = pick(row, ['name', 'country', 'countryname', 'nation']);
      const codeRaw = pick(row, ['code', 'countrycode', 'iso', 'isocode']);

      if (!name && !codeRaw) {
        skippedCount++;
        continue;
      }

      const existing =
        (codeRaw ? byCode.get(codeRaw.toUpperCase()) : undefined) ??
        (name ? byName.get(name.toLowerCase()) : undefined);

      const region = pick(row, ['region', 'continent']);
      const currency = pick(row, ['currency', 'currencycode'])?.toUpperCase();
      const avgTuitionMinUsd = parseIntOpt(
        pick(row, ['avgtuitionminusd', 'tuitionminusd', 'mintuition', 'tuitionmin'])
      );
      const avgTuitionMaxUsd = parseIntOpt(
        pick(row, ['avgtuitionmaxusd', 'tuitionmaxusd', 'maxtuition', 'tuitionmax'])
      );
      const avgLivingCostMonthUsd = parseIntOpt(
        pick(row, ['avglivingcostmonthusd', 'livingcostmonthusd', 'livingcost'])
      );
      const postStudyWorkYears = parseFloatOpt(
        pick(row, ['poststudyworkyears', 'poststudywork', 'psw'])
      );
      const partTimeWorkHoursWeek = parseIntOpt(
        pick(row, ['parttimeworkhoursweek', 'parttimehours', 'parttimework'])
      );
      const prPathwayAvailable = parseBoolOpt(
        pick(row, ['prpathwayavailable', 'prpathway', 'pr'])
      );
      const description = pick(row, ['description', 'about', 'overview']);

      if (existing) {
        const updated = await prisma.country.update({
          where: { id: existing.id },
          data: {
            ...(name && { name }),
            ...(region && { region }),
            ...(currency && { currency }),
            ...(avgTuitionMinUsd !== undefined && { avgTuitionMinUsd }),
            ...(avgTuitionMaxUsd !== undefined && { avgTuitionMaxUsd }),
            ...(avgLivingCostMonthUsd !== undefined && { avgLivingCostMonthUsd }),
            ...(postStudyWorkYears !== undefined && { postStudyWorkYears }),
            ...(partTimeWorkHoursWeek !== undefined && { partTimeWorkHoursWeek }),
            ...(prPathwayAvailable !== undefined && { prPathwayAvailable }),
            ...(description && { description }),
          },
        });
        byName.set(updated.name.toLowerCase(), updated);
        byCode.set(updated.code.toUpperCase(), updated);
        updatedCount++;
      } else if (name) {
        let candidateCode = (
          codeRaw ||
          name.replace(/[^a-zA-Z]/g, '').slice(0, 3) ||
          'CTY'
        ).toUpperCase();
        if (candidateCode.length < 2) candidateCode = 'CTY';
        let suffix = 1;
        let uniqueCode = candidateCode;
        while (byCode.has(uniqueCode)) {
          uniqueCode = `${candidateCode.slice(0, 3)}${suffix++}`;
        }

        const created = await prisma.country.create({
          data: {
            name,
            code: uniqueCode,
            currency: currency ?? 'USD',
            ...(region && { region }),
            ...(avgTuitionMinUsd !== undefined && { avgTuitionMinUsd }),
            ...(avgTuitionMaxUsd !== undefined && { avgTuitionMaxUsd }),
            ...(avgLivingCostMonthUsd !== undefined && { avgLivingCostMonthUsd }),
            ...(postStudyWorkYears !== undefined && { postStudyWorkYears }),
            ...(partTimeWorkHoursWeek !== undefined && { partTimeWorkHoursWeek }),
            ...(prPathwayAvailable !== undefined && { prPathwayAvailable }),
            ...(description && { description }),
            isActive: true,
          },
        });
        byName.set(created.name.toLowerCase(), created);
        byCode.set(created.code.toUpperCase(), created);
        createdCount++;
      } else {
        skippedCount++;
      }
    }

    await createAuditLog({
      adminId,
      action: 'IMPORT_COUNTRIES_CSV',
      targetType: 'Country',
      targetId: 'BULK_CSV',
      details: {
        totalRows: rawRows.length,
        createdCount,
        updatedCount,
        skippedCount,
      },
      ipAddress,
    });

    return {
      totalRows: rawRows.length,
      createdCount,
      updatedCount,
      skippedCount,
    };
  }
}

export const adminService = new AdminService();
