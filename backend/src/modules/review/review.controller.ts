import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { reviewService } from './review.service';

export class ReviewController {
  getAgencyReviews = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await reviewService.getAgencyReviews(
      req.params.agencyId as string,
      page,
      limit
    );
    return sendResponse(
      res,
      200,
      'Agency reviews fetched successfully',
      { summary: result.agencySummary, reviews: result.reviews },
      result.meta
    );
  });

  createReview = asyncHandler(async (req: Request, res: Response) => {
    const review = await reviewService.createReview(
      req.user!.id,
      req.params.agencyId as string,
      req.body
    );
    return sendResponse(res, 201, 'Review submitted successfully', review);
  });

  updateReview = asyncHandler(async (req: Request, res: Response) => {
    const updated = await reviewService.updateReview(
      req.user!.studentId,
      req.params.reviewId as string,
      req.body
    );
    return sendResponse(res, 200, 'Review updated successfully', updated);
  });

  deleteReview = asyncHandler(async (req: Request, res: Response) => {
    await reviewService.deleteReview(req.user!, req.params.reviewId as string);
    return sendResponse(res, 200, 'Review deleted successfully');
  });

  respondToReview = asyncHandler(async (req: Request, res: Response) => {
    const response = await reviewService.respondToReview(
      req.user!.agencyId,
      req.params.reviewId as string,
      req.body
    );
    return sendResponse(res, 201, 'Response posted successfully', response);
  });
}

export const reviewController = new ReviewController();
