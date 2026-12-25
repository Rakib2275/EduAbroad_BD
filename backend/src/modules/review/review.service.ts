import {
  AgencyStatus,
  ApplicationStatus,
  NotificationType,
  ReviewStatus,
  Role,
} from '@prisma/client';
import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import {
  CreateReviewInput,
  UpdateReviewInput,
  AgencyResponseInput,
} from './review.interface';

export class ReviewService {
  async recalculateAgencyRating(agencyId: string) {
    const agg = await prisma.agencyReview.aggregate({
      where: { agencyId, status: ReviewStatus.APPROVED },
      _avg: { rating: true },
      _count: { id: true },
    });

    await prisma.agency.update({
      where: { id: agencyId },
      data: {
        averageRating: Number((agg._avg.rating ?? 0).toFixed(2)),
        totalReviews: agg._count.id,
      },
    });
  }

  async getAgencyReviews(agencyId: string, page = 1, limit = 10) {
    const agency = await prisma.agency.findFirst({
      where: { id: agencyId, status: AgencyStatus.APPROVED },
      select: { id: true, name: true, averageRating: true, totalReviews: true },
    });
    if (!agency) {
      throw ApiError.notFound('Approved agency not found');
    }

    const skip = (page - 1) * limit;
    const where = { agencyId, status: ReviewStatus.APPROVED };

    const [reviews, total] = await Promise.all([
      prisma.agencyReview.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              profilePictureUrl: true,
              user: { select: { fullName: true } },
            },
          },
          response: true,
        },
      }),
      prisma.agencyReview.count({ where }),
    ]);

    return {
      agencySummary: agency,
      reviews,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async createReview(
    userId: string,
    agencyId: string,
    input: CreateReviewInput
  ) {
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) {
      throw ApiError.notFound('Student profile not found');
    }

    const agency = await prisma.agency.findFirst({
      where: { id: agencyId, status: AgencyStatus.APPROVED },
    });
    if (!agency) {
      throw ApiError.notFound('Approved agency not found');
    }

    // Check if student has an application with this agency to verify client status
    let isVerifiedClient = false;
    let verifiedApplicationId: string | undefined;

    if (input.applicationId) {
      const app = await prisma.application.findFirst({
        where: {
          id: input.applicationId,
          studentId: student.id,
          agencyId,
          status: {
            in: [
              ApplicationStatus.UNDER_REVIEW,
              ApplicationStatus.ACCEPTED,
              ApplicationStatus.IN_PROGRESS,
              ApplicationStatus.COMPLETED,
            ],
          },
        },
      });
      if (!app) {
        throw ApiError.badRequest(
          'Provided applicationId is not a valid processed application with this agency'
        );
      }
      isVerifiedClient = true;
      verifiedApplicationId = app.id;
    } else {
      const existingApp = await prisma.application.findFirst({
        where: {
          studentId: student.id,
          agencyId,
          status: { not: ApplicationStatus.WITHDRAWN },
        },
      });
      if (existingApp) {
        isVerifiedClient = true;
      }
    }

    const review = await prisma.agencyReview.create({
      data: {
        agencyId,
        studentId: student.id,
        applicationId: verifiedApplicationId,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        isVerifiedClient,
        status: ReviewStatus.APPROVED,
      },
      include: {
        student: { select: { user: { select: { fullName: true } } } },
      },
    });

    await this.recalculateAgencyRating(agencyId);

    return review;
  }

  async updateReview(
    studentId: string | undefined,
    reviewId: string,
    input: UpdateReviewInput
  ) {
    const review = await prisma.agencyReview.findFirst({
      where: { id: reviewId, studentId },
    });
    if (!review) {
      throw ApiError.notFound('Review not found or you do not own it');
    }

    const updated = await prisma.agencyReview.update({
      where: { id: reviewId },
      data: input,
    });

    await this.recalculateAgencyRating(review.agencyId);
    return updated;
  }

  async deleteReview(
    requester: { role: Role; studentId?: string },
    reviewId: string
  ) {
    const review = await prisma.agencyReview.findUnique({
      where: { id: reviewId },
    });
    if (!review) {
      throw ApiError.notFound('Review not found');
    }

    if (
      requester.role === Role.STUDENT &&
      review.studentId !== requester.studentId
    ) {
      throw ApiError.forbidden('You can only delete your own review');
    }

    await prisma.agencyReview.delete({ where: { id: reviewId } });
    await this.recalculateAgencyRating(review.agencyId);
  }

  async respondToReview(
    agencyId: string | undefined,
    reviewId: string,
    input: AgencyResponseInput
  ) {
    const review = await prisma.agencyReview.findUnique({
      where: { id: reviewId },
      include: { student: { select: { userId: true } } },
    });
    if (!review) {
      throw ApiError.notFound('Review not found');
    }

    if (review.agencyId !== agencyId) {
      throw ApiError.forbidden('You can only respond to reviews on your own agency');
    }

    const response = await prisma.agencyResponse.upsert({
      where: { reviewId },
      update: { message: input.message },
      create: {
        reviewId,
        agencyId,
        message: input.message,
      },
    });

    await prisma.notification.create({
      data: {
        userId: review.student.userId,
        type: NotificationType.REVIEW_RESPONSE,
        title: 'Agency Replied to Your Review',
        message: 'An agency has posted a response to your review.',
        metadata: { reviewId, agencyId },
      },
    });

    return response;
  }
}

export const reviewService = new ReviewService();
