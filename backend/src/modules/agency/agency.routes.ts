import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadImage, uploadDocument } from '../../middleware/upload.middleware';
import { agencyController } from './agency.controller';
import {
  listAgenciesQuerySchema,
  agencyIdParamSchema,
  updateAgencyProfileSchema,
  uploadAgencyDocSchema,
  createAgencyServiceSchema,
  updateAgencyServiceSchema,
  serviceIdParamSchema,
} from './agency.validation';

const router = Router();

// Public routes
router.get('/', validate(listAgenciesQuerySchema), agencyController.listApprovedAgencies);

// Agency private routes (must be registered before /:id)
router.get('/me/profile', authenticate, authorize(Role.AGENCY), agencyController.getOwnProfile);
router.patch(
  '/me/profile',
  authenticate,
  authorize(Role.AGENCY),
  uploadImage.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  validate(updateAgencyProfileSchema),
  agencyController.updateOwnProfile
);
router.post(
  '/me/documents',
  authenticate,
  authorize(Role.AGENCY),
  uploadDocument.single('file'),
  validate(uploadAgencyDocSchema),
  agencyController.uploadDocument
);
router.get(
  '/me/services',
  authenticate,
  authorize(Role.AGENCY),
  agencyController.listOwnServices
);
router.post(
  '/me/services',
  authenticate,
  authorize(Role.AGENCY),
  validate(createAgencyServiceSchema),
  agencyController.addService
);
router.patch(
  '/me/services/:serviceId',
  authenticate,
  authorize(Role.AGENCY),
  validate(updateAgencyServiceSchema),
  agencyController.updateService
);
router.delete(
  '/me/services/:serviceId',
  authenticate,
  authorize(Role.AGENCY),
  validate(serviceIdParamSchema),
  agencyController.deleteService
);
router.get(
  '/me/statistics',
  authenticate,
  authorize(Role.AGENCY),
  agencyController.getOwnStatistics
);
router.get(
  '/me/dashboard',
  authenticate,
  authorize(Role.AGENCY),
  agencyController.getDashboard
);

// Public single agency route
router.get('/:id', validate(agencyIdParamSchema), agencyController.getPublicAgencyById);

export default router;
