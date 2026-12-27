import {
  AgencyStatus,
  ApplicationStatus,
  NotificationType,
  Role,
} from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import {
  CreateApplicationInput,
  UpdateApplicationStatusInput,
} from './application.interface';

export class ApplicationService {
  private generateReferenceCode(): string {
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `EABD-${new Date().getFullYear()}-${rand}`;
  }

  async createApplication(userId: string, input: CreateApplicationInput) {
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) {
      throw ApiError.notFound('Student profile not found');
    }

    const agency = await prisma.agency.findFirst({
      where: { id: input.agencyId, status: AgencyStatus.APPROVED },
      select: { id: true, userId: true, name: true },
    });
    if (!agency) {
      throw ApiError.badRequest('Selected agency does not exist or is not approved');
    }

    const country = await prisma.country.findUnique({
      where: { id: input.countryId },
    });
    if (!country) {
      throw ApiError.notFound('Country not found');
    }

    if (input.documentIds && input.documentIds.length > 0) {
      const ownedCount = await prisma.studentDocument.count({
        where: {
          id: { in: input.documentIds },
          studentId: student.id,
        },
      });
      if (ownedCount !== input.documentIds.length) {
        throw ApiError.badRequest('One or more selected documents do not belong to you');
      }
    }

    const application = await prisma.$transaction(async (tx) => {
      const created = await tx.application.create({
        data: {
          referenceCode: this.generateReferenceCode(),
          studentId: student.id,
          agencyId: agency.id,
          countryId: input.countryId,
          universityId: input.universityId,
          programId: input.programId,
          intake: input.intake,
          documentShareConsent: input.documentShareConsent,
          studentNotes: input.studentNotes,
          status: ApplicationStatus.PENDING,
          ...(input.documentIds &&
            input.documentIds.length > 0 && {
              documents: {
                create: input.documentIds.map((docId) => ({
                  documentId: docId,
                })),
              },
            }),
          statusHistory: {
            create: {
              fromStatus: null,
              toStatus: ApplicationStatus.PENDING,
              changedById: userId,
              changedByRole: Role.STUDENT,
              remarks: 'Application submitted by student',
            },
          },
        },
        include: {
          agency: { select: { id: true, name: true } },
          country: { select: { id: true, name: true, code: true } },
          university: { select: { id: true, name: true } },
          program: { select: { id: true, name: true, degreeLevel: true } },
        },
      });

      await tx.notification.create({
        data: {
          userId: agency.userId,
          type: NotificationType.APPLICATION_UPDATE,
          title: 'New Student Application Received',
          message: `Application ${created.referenceCode} has been submitted to ${agency.name}.`,
          metadata: { applicationId: created.id },
        },
      });

      return created;
    });

    return application;
  }

  async listStudentApplications(
    userId: string,
    status?: ApplicationStatus,
    page = 1,
    limit = 12
  ) {
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) {
      throw ApiError.notFound('Student profile not found');
    }

    const skip = (page - 1) * limit;
    const where = {
      studentId: student.id,
      ...(status && { status }),
    };

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { submittedAt: 'desc' },
        include: {
          agency: { select: { id: true, name: true, city: true, logoUrl: true } },
          country: { select: { id: true, name: true, code: true } },
          university: { select: { id: true, name: true } },
          program: { select: { id: true, name: true, degreeLevel: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    return {
      applications,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async listAgencyApplications(
    userId: string,
    status?: ApplicationStatus,
    page = 1,
    limit = 12
  ) {
    const agency = await prisma.agency.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!agency) {
      throw ApiError.notFound('Agency profile not found');
    }

    const skip = (page - 1) * limit;
    const where = {
      agencyId: agency.id,
      ...(status && { status }),
    };

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { submittedAt: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              ieltsOverall: true,
              maxAnnualBudgetUsd: true,
              user: { select: { id: true, fullName: true, email: true, phone: true } },
            },
          },
          country: { select: { id: true, name: true, code: true } },
          university: { select: { id: true, name: true } },
          program: { select: { id: true, name: true, degreeLevel: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    return {
      applications,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getApplicationById(
    applicationId: string,
    requester: { id: string; role: Role; studentId?: string; agencyId?: string }
  ) {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        student: {
          include: {
            user: { select: { id: true, fullName: true, email: true, phone: true } },
            academicRecords: true,
          },
        },
        agency: { select: { id: true, name: true, email: true, phone: true, city: true } },
        country: true,
        university: true,
        program: true,
        documents: { include: { document: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
        review: true,
      },
    });

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    if (
      requester.role === Role.STUDENT &&
      application.studentId !== requester.studentId
    ) {
      throw ApiError.forbidden('You do not have access to this application');
    }

    if (
      requester.role === Role.AGENCY &&
      application.agencyId !== requester.agencyId
    ) {
      throw ApiError.forbidden('You do not have access to this application');
    }

    return application;
  }

  async updateApplicationStatus(
    applicationId: string,
    requester: { id: string; role: Role; agencyId?: string },
    input: UpdateApplicationStatusInput
  ) {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        student: { select: { userId: true } },
      },
    });

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    if (
      requester.role === Role.AGENCY &&
      application.agencyId !== requester.agencyId
    ) {
      throw ApiError.forbidden('You can only update applications assigned to your agency');
    }

    if (application.status === ApplicationStatus.WITHDRAWN) {
      throw ApiError.badRequest('Cannot update status of a withdrawn application');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id: applicationId },
        data: {
          status: input.status,
          ...(input.agencyNotes !== undefined && { agencyNotes: input.agencyNotes }),
        },
      });

      await tx.applicationStatusHistory.create({
        data: {
          applicationId,
          fromStatus: application.status,
          toStatus: input.status,
          changedById: requester.id,
          changedByRole: requester.role,
          remarks: input.remarks,
        },
      });

      await tx.notification.create({
        data: {
          userId: application.student.userId,
          type: NotificationType.APPLICATION_UPDATE,
          title: `Application ${application.referenceCode} Updated`,
          message: `Your application status changed from ${application.status} to ${input.status}.`,
          metadata: { applicationId, status: input.status },
        },
      });

      return app;
    });

    return updated;
  }

  async getApplicationHistory(
    applicationId: string,
    requester: { role: Role; studentId?: string; agencyId?: string }
  ) {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      select: { id: true, studentId: true, agencyId: true },
    });

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    if (
      requester.role === Role.STUDENT &&
      application.studentId !== requester.studentId
    ) {
      throw ApiError.forbidden('Access denied');
    }

    if (
      requester.role === Role.AGENCY &&
      application.agencyId !== requester.agencyId
    ) {
      throw ApiError.forbidden('Access denied');
    }

    return prisma.applicationStatusHistory.findMany({
      where: { applicationId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async withdrawApplication(applicationId: string, userId: string, studentId?: string) {
    const application = await prisma.application.findFirst({
      where: { id: applicationId, studentId },
    });

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    if (application.status !== ApplicationStatus.PENDING) {
      throw ApiError.badRequest(
        'Only PENDING applications can be withdrawn/cancelled'
      );
    }

    await prisma.$transaction([
      prisma.application.update({
        where: { id: applicationId },
        data: { status: ApplicationStatus.WITHDRAWN },
      }),
      prisma.applicationStatusHistory.create({
        data: {
          applicationId,
          fromStatus: application.status,
          toStatus: ApplicationStatus.WITHDRAWN,
          changedById: userId,
          changedByRole: Role.STUDENT,
          remarks: 'Application withdrawn by student',
        },
      }),
    ]);
  }
}

export const applicationService = new ApplicationService();
