import { AgencyStatus, ApplicationStatus, Prisma, VerificationStatus } from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import {
  uploadToCloudinary,
  uploadDocumentToCloudinary,
  deleteFromCloudinary,
} from '../../config/cloudinary';
import {
  AgencyFilterQuery,
  UpdateAgencyProfileInput,
  CreateAgencyServiceInput,
  UploadAgencyDocumentInput,
} from './agency.interface';

export class AgencyService {
  private async getAgencyByUserId(userId: string) {
    const agency = await prisma.agency.findUnique({ where: { userId } });
    if (!agency) {
      throw ApiError.notFound('Agency profile not found');
    }
    return agency;
  }

  async listApprovedAgencies(filters: AgencyFilterQuery) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;
    const skip = (page - 1) * limit;

    const where: Prisma.AgencyWhereInput = {
      status: AgencyStatus.APPROVED,
      ...(filters.country && {
        supportedCountries: { has: filters.country },
      }),
      ...(filters.minRating !== undefined && {
        averageRating: { gte: filters.minRating },
      }),
      ...(filters.city && {
        city: { contains: filters.city, mode: 'insensitive' },
      }),
      ...(filters.maxFeeBdt !== undefined && {
        serviceFeeMinBdt: { lte: filters.maxFeeBdt },
      }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { tagline: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [agencies, total] = await Promise.all([
      prisma.agency.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isFeatured: 'desc' }, { averageRating: 'desc' }],
        select: {
          id: true,
          name: true,
          slug: true,
          tagline: true,
          city: true,
          logoUrl: true,
          supportedCountries: true,
          serviceFeeMinBdt: true,
          serviceFeeMaxBdt: true,
          averageRating: true,
          totalReviews: true,
          isFeatured: true,
          establishedYear: true,
        },
      }),
      prisma.agency.count({ where }),
    ]);

    return {
      agencies,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getPublicAgencyById(agencyId: string) {
    const agency = await prisma.agency.findFirst({
      where: { id: agencyId, status: AgencyStatus.APPROVED },
      include: {
        services: { where: { isActive: true } },
        members: true,
        visaStatistics: {
          where: { verificationStatus: VerificationStatus.VERIFIED },
          include: { country: { select: { id: true, name: true, code: true } } },
          orderBy: { year: 'desc' },
        },
      },
    });

    if (!agency) {
      throw ApiError.notFound('Approved agency not found');
    }

    return agency;
  }

  async getOwnProfile(userId: string) {
    const agency = await prisma.agency.findUnique({
      where: { userId },
      include: {
        documents: true,
        services: true,
        members: true,
      },
    });

    if (!agency) {
      throw ApiError.notFound('Agency profile not found');
    }

    return agency;
  }

  async updateOwnProfile(
    userId: string,
    input: UpdateAgencyProfileInput,
    files?: { logo?: Express.Multer.File[]; cover?: Express.Multer.File[] }
  ) {
    const agency = await this.getAgencyByUserId(userId);
    const updateData: Prisma.AgencyUpdateInput = { ...input };

    if (files?.logo?.[0]) {
      const uploadedLogo = await uploadToCloudinary(
        files.logo[0].buffer,
        'agencies/logos',
        `agency-logo-${agency.id}`
      );
      if (agency.logoPublicId) {
        await deleteFromCloudinary(agency.logoPublicId).catch(() => undefined);
      }
      updateData.logoUrl = uploadedLogo.url;
      updateData.logoPublicId = uploadedLogo.publicId;
    }

    if (files?.cover?.[0]) {
      const uploadedCover = await uploadToCloudinary(
        files.cover[0].buffer,
        'agencies/covers',
        `agency-cover-${agency.id}`
      );
      if (agency.coverPublicId) {
        await deleteFromCloudinary(agency.coverPublicId).catch(() => undefined);
      }
      updateData.coverUrl = uploadedCover.url;
      updateData.coverPublicId = uploadedCover.publicId;
    }

    return prisma.agency.update({
      where: { id: agency.id },
      data: updateData,
    });
  }

  async uploadVerificationDocument(userId: string, input: UploadAgencyDocumentInput) {
    const agency = await this.getAgencyByUserId(userId);
    const uploaded = await uploadDocumentToCloudinary(
      input.file.buffer,
      `agencies/${agency.id}/documents`,
      input.documentType.toLowerCase()
    );

    return prisma.agencyDocument.create({
      data: {
        agencyId: agency.id,
        title: input.title,
        documentType: input.documentType,
        fileUrl: uploaded.url,
        filePublicId: uploaded.publicId,
        mimeType: input.file.mimetype,
        fileSize: input.file.size,
      },
    });
  }

  async listOwnServices(userId: string) {
    const agency = await this.getAgencyByUserId(userId);
    return prisma.agencyService.findMany({
      where: { agencyId: agency.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addService(userId: string, input: CreateAgencyServiceInput) {
    const agency = await this.getAgencyByUserId(userId);
    return prisma.agencyService.create({
      data: {
        agencyId: agency.id,
        ...input,
      },
    });
  }

  async updateService(
    userId: string,
    serviceId: string,
    input: Partial<CreateAgencyServiceInput>
  ) {
    const agency = await this.getAgencyByUserId(userId);
    const existing = await prisma.agencyService.findFirst({
      where: { id: serviceId, agencyId: agency.id },
    });
    if (!existing) {
      throw ApiError.notFound('Agency service not found');
    }

    return prisma.agencyService.update({
      where: { id: serviceId },
      data: input,
    });
  }

  async deleteService(userId: string, serviceId: string) {
    const agency = await this.getAgencyByUserId(userId);
    const existing = await prisma.agencyService.findFirst({
      where: { id: serviceId, agencyId: agency.id },
    });
    if (!existing) {
      throw ApiError.notFound('Agency service not found');
    }

    await prisma.agencyService.delete({ where: { id: serviceId } });
  }

  async getOwnStatistics(userId: string) {
    const agency = await this.getAgencyByUserId(userId);
    return prisma.visaStatistics.findMany({
      where: { agencyId: agency.id },
      include: { country: { select: { id: true, name: true, code: true } } },
      orderBy: { year: 'desc' },
    });
  }

  async getDashboardKpis(userId: string) {
    const agency = await this.getAgencyByUserId(userId);

    const [totalApps, pendingApps, underReviewApps, acceptedApps, completedApps, rejectedApps] =
      await Promise.all([
        prisma.application.count({ where: { agencyId: agency.id } }),
        prisma.application.count({
          where: { agencyId: agency.id, status: ApplicationStatus.PENDING },
        }),
        prisma.application.count({
          where: { agencyId: agency.id, status: ApplicationStatus.UNDER_REVIEW },
        }),
        prisma.application.count({
          where: { agencyId: agency.id, status: ApplicationStatus.ACCEPTED },
        }),
        prisma.application.count({
          where: { agencyId: agency.id, status: ApplicationStatus.COMPLETED },
        }),
        prisma.application.count({
          where: { agencyId: agency.id, status: ApplicationStatus.REJECTED },
        }),
      ]);

    return {
      agencyStatus: agency.status,
      averageRating: agency.averageRating,
      totalReviews: agency.totalReviews,
      applications: {
        total: totalApps,
        pending: pendingApps,
        underReview: underReviewApps,
        accepted: acceptedApps,
        completed: completedApps,
        rejected: rejectedApps,
      },
    };
  }
}

export const agencyService = new AgencyService();
