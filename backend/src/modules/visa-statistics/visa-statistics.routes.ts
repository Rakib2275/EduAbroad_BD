import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { visaStatisticsController } from './visa-statistics.controller';
import {
  countryIdParamSchema,
  agencyIdParamSchema,
  statIdParamSchema,
  createCountryVisaStatSchema,
  createAgencyVisaStatSchema,
  updateVisaStatSchema,
} from './visa-statistics.validation';

const router = Router();

router.get('/countries', visaStatisticsController.getAllCountryStats);
router.get(
  '/countries/:countryId',
  validate(countryIdParamSchema),
  visaStatisticsController.getCountryStats
);
router.get(
  '/agencies/:agencyId',
  validate(agencyIdParamSchema),
  visaStatisticsController.getAgencyStats
);

router.post(
  '/countries',
  authenticate,
  authorize(Role.ADMIN),
  validate(createCountryVisaStatSchema),
  visaStatisticsController.upsertCountryStat
);

router.post(
  '/agencies/:agencyId',
  authenticate,
  authorize(Role.ADMIN),
  validate(createAgencyVisaStatSchema),
  visaStatisticsController.addAgencyStat
);

router.patch(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(updateVisaStatSchema),
  visaStatisticsController.updateVisaStat
);

export default router;
