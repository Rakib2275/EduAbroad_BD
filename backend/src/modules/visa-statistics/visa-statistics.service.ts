import { VisaStatScope, VerificationStatus } from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../utils/auditLog';
import {
  CreateCountryVisaStatInput,
  CreateAgencyVisaStatInput,
  UpdateVisaStatInput,
} from './visa-statistics.interface';

export class VisaStatisticsService {
  private computeApprovalRate(total: number, approved: number, pending = 0): number {
    const decided = total - pending;
    const denominator = decided > 0 ? decided : total;
    if (denominator <= 0) return 0;
    return Number(((approved / denominator) * 100).toFixed(2));
  }

  async getAllCountryStats() {
    return prisma.visaStatistics.findMany({
      where: {
        scope: VisaStatScope.COUNTRY,
        verificationStatus: VerificationStatus.VERIFIED,
      },
      include: {
        country: { select: { id: true, name: true, code: true, flagUrl: true } },
      },
      orderBy: [{ year: 'desc' }, { approvalRate: 'desc' }],
    });
  }

  async getCountryStats(countryId: string) {
    const country = await prisma.country.findUnique({ where: { id: countryId } });
    if (!country) {
      throw ApiError.notFound('Country not found');
    }

    const stats = await prisma.visaStatistics.findMany({
      where: {
        scope: VisaStatScope.COUNTRY,
        countryId,
        verificationStatus: VerificationStatus.VERIFIED,
      },
      orderBy: { year: 'desc' },
    });

    return { country, statistics: stats };
  }

  async getAgencyStats(agencyId: string) {
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      select: { id: true, name: true, slug: true, status: true },
    });
    if (!agency) {
      throw ApiError.notFound('Agency not found');
    }

    const stats = await prisma.visaStatistics.findMany({
      where: {
        scope: VisaStatScope.AGENCY,
        agencyId,
        verificationStatus: VerificationStatus.VERIFIED,
      },
      include: {
        country: { select: { id: true, name: true, code: true } },
      },
      orderBy: { year: 'desc' },
    });

    return { agency, statistics: stats };
  }

  async upsertCountryStat(adminId: string, input: CreateCountryVisaStatInput) {
    const country = await prisma.country.findUnique({
      where: { id: input.countryId },
    });
    if (!country) {
      throw ApiError.notFound('Country not found');
    }

    const approvalRate = this.computeApprovalRate(
      input.totalApplications,
      input.approvedCount,
      input.pendingCount ?? 0
    );

    const existing = await prisma.visaStatistics.findFirst({
      where: {
        scope: VisaStatScope.COUNTRY,
        countryId: input.countryId,
        year: input.year,
        reportingPeriod: input.reportingPeriod,
      },
    });

    const record = existing
      ? await prisma.visaStatistics.update({
          where: { id: existing.id },
          data: {
            ...input,
            approvalRate,
            verificationStatus: VerificationStatus.VERIFIED,
            verifiedByAdminId: adminId,
            verifiedAt: new Date(),
          },
        })
      : await prisma.visaStatistics.create({
          data: {
            ...input,
            scope: VisaStatScope.COUNTRY,
            approvalRate,
            verificationStatus: VerificationStatus.VERIFIED,
            verifiedByAdminId: adminId,
            verifiedAt: new Date(),
          },
        });

    await createAuditLog({
      adminId,
      action: existing ? 'UPDATE_COUNTRY_VISA_STAT' : 'CREATE_COUNTRY_VISA_STAT',
      targetType: 'VisaStatistics',
      targetId: record.id,
      details: { countryId: input.countryId, year: input.year, approvalRate },
    });

    return record;
  }

  async addAgencyStat(
    adminId: string,
    agencyId: string,
    input: CreateAgencyVisaStatInput
  ) {
    const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
    if (!agency) {
      throw ApiError.notFound('Agency not found');
    }

    const approvalRate = this.computeApprovalRate(
      input.totalApplications,
      input.approvedCount,
      input.pendingCount ?? 0
    );

    const record = await prisma.visaStatistics.create({
      data: {
        ...input,
        scope: VisaStatScope.AGENCY,
        agencyId,
        approvalRate,
        verificationStatus: input.verificationStatus ?? VerificationStatus.VERIFIED,
        verifiedByAdminId: adminId,
        verifiedAt: new Date(),
      },
    });

    await createAuditLog({
      adminId,
      action: 'VERIFY_AGENCY_VISA_STAT',
      targetType: 'VisaStatistics',
      targetId: record.id,
      details: { agencyId, countryId: input.countryId, year: input.year, approvalRate },
    });

    return record;
  }

  async updateVisaStat(
    adminId: string,
    id: string,
    input: UpdateVisaStatInput
  ) {
    const existing = await prisma.visaStatistics.findUnique({ where: { id } });
    if (!existing) {
      throw ApiError.notFound('Visa statistics record not found');
    }

    const total = input.totalApplications ?? existing.totalApplications;
    const approved = input.approvedCount ?? existing.approvedCount;
    const pending = input.pendingCount ?? existing.pendingCount;
    const approvalRate = this.computeApprovalRate(total, approved, pending);

    const updated = await prisma.visaStatistics.update({
      where: { id },
      data: {
        ...input,
        approvalRate,
        ...(input.verificationStatus === VerificationStatus.VERIFIED && {
          verifiedByAdminId: adminId,
          verifiedAt: new Date(),
        }),
      },
    });

    await createAuditLog({
      adminId,
      action: 'UPDATE_VISA_STAT',
      targetType: 'VisaStatistics',
      targetId: id,
      details: {
        verificationStatus: updated.verificationStatus,
        approvalRate: updated.approvalRate,
      },
    });

    return updated;
  }
}

export const visaStatisticsService = new VisaStatisticsService();
