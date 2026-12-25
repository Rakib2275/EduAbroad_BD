import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { countryController } from './country.controller';
import {
  countryIdParamSchema,
  createCountrySchema,
  updateCountrySchema,
} from './country.validation';

const router = Router();

router.get('/', countryController.listCountries);
router.get('/:id', validate(countryIdParamSchema), countryController.getCountryById);

router.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validate(createCountrySchema),
  countryController.createCountry
);

router.patch(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(updateCountrySchema),
  countryController.updateCountry
);

router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(countryIdParamSchema),
  countryController.deleteCountry
);

export default router;
