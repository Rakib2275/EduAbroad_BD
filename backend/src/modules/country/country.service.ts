import { VisaStatScope, VerificationStatus } from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../utils/auditLog';
import { CreateCountryInput, UpdateCountryInput } from './country.interface';

export class CountryService {
  async listCountries(includeInactive = false) {
    return prisma.country.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { universities: true } },
      },
    });
  }

  async getCountryById(id: string) {
    const country = await prisma.country.findUnique({
      where: { id },
      include: {
        visaStatistics: {
          where: {
            scope: VisaStatScope.COUNTRY,
            verificationStatus: VerificationStatus.VERIFIED,
          },
          orderBy: { year: 'desc' },
        },
        _count: { select: { universities: true } },
      },
    });

    if (!country) {
      throw ApiError.notFound('Country not found');
    }

    return country;
  }

  async createCountry(adminId: string, input: CreateCountryInput) {
    const existing = await prisma.country.findFirst({
      where: {
        OR: [{ name: input.name }, { code: input.code }],
      },
    });
    if (existing) {
      throw ApiError.conflict('Country with this name or code already exists');
    }

    const country = await prisma.country.create({ data: input });

    await createAuditLog({
      adminId,
      action: 'CREATE_COUNTRY',
      targetType: 'Country',
      targetId: country.id,
      details: { name: country.name, code: country.code },
    });

    return country;
  }

  async updateCountry(adminId: string, id: string, input: UpdateCountryInput) {
    const existing = await prisma.country.findUnique({ where: { id } });
    if (!existing) {
      throw ApiError.notFound('Country not found');
    }

    const updated = await prisma.country.update({
      where: { id },
      data: input,
    });

    await createAuditLog({
      adminId,
      action: 'UPDATE_COUNTRY',
      targetType: 'Country',
      targetId: id,
      details: input as Record<string, unknown>,
    });

    return updated;
  }

  async deleteCountry(adminId: string, id: string) {
    const existing = await prisma.country.findUnique({ where: { id } });
    if (!existing) {
      throw ApiError.notFound('Country not found');
    }

    await prisma.country.delete({ where: { id } });

    await createAuditLog({
      adminId,
      action: 'DELETE_COUNTRY',
      targetType: 'Country',
      targetId: id,
      details: { name: existing.name },
    });
  }
}

export const countryService = new CountryService();
