import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { reviewController } from './review.controller';
import {
  agencyReviewsParamSchema,
  createReviewSchema,
  updateReviewSchema,
  reviewIdParamSchema,
  agencyResponseSchema,
} from './review.validation';

export const agencyReviewsRouter = Router({ mergeParams: true });

agencyReviewsRouter.get(
  '/',
  validate(agencyReviewsParamSchema),
  reviewController.getAgencyReviews
);

agencyReviewsRouter.post(
  '/',
  authenticate,
  authorize(Role.STUDENT),
  validate(createReviewSchema),
  reviewController.createReview
);

const router = Router();

router.patch(
  '/:reviewId',
  authenticate,
  authorize(Role.STUDENT),
  validate(updateReviewSchema),
  reviewController.updateReview
);

router.delete(
  '/:reviewId',
  authenticate,
  authorize(Role.STUDENT, Role.ADMIN),
  validate(reviewIdParamSchema),
  reviewController.deleteReview
);

router.post(
  '/:reviewId/respond',
  authenticate,
  authorize(Role.AGENCY),
  validate(agencyResponseSchema),
  reviewController.respondToReview
);

export default router;
