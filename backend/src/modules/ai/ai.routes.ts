import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { aiLimiter } from '../../middleware/rateLimit.middleware';
import { aiController } from './ai.controller';
import {
  eligibilityCheckSchema,
  recommendCountriesSchema,
  compareUniversitiesSchema,
  recommendationIdParamSchema,
} from './ai.validation';

const router = Router();

// Strictly Student role only — Agencies have NO access to AI endpoints
router.use(authenticate, authorize(Role.STUDENT));

router.post(
  '/eligibility-check',
  aiLimiter,
  validate(eligibilityCheckSchema),
  aiController.eligibilityCheck
);

router.post(
  '/recommend-countries',
  aiLimiter,
  validate(recommendCountriesSchema),
  aiController.recommendCountries
);

router.post(
  '/compare-universities',
  aiLimiter,
  validate(compareUniversitiesSchema),
  aiController.compareUniversities
);

router.get('/recommendations', aiController.listRecommendations);
router.get(
  '/recommendations/:id',
  validate(recommendationIdParamSchema),
  aiController.getRecommendationById
);
router.delete(
  '/recommendations/:id',
  validate(recommendationIdParamSchema),
  aiController.deleteRecommendation
);

export default router;
