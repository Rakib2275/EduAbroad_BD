import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize, requireApprovedAgency } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { applicationController } from './application.controller';
import {
  createApplicationSchema,
  applicationIdParamSchema,
  updateApplicationStatusSchema,
  listApplicationsQuerySchema,
} from './application.validation';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize(Role.STUDENT),
  validate(createApplicationSchema),
  applicationController.createApplication
);

router.get(
  '/me',
  authorize(Role.STUDENT),
  validate(listApplicationsQuerySchema),
  applicationController.listStudentApplications
);

router.get(
  '/agency',
  authorize(Role.AGENCY),
  requireApprovedAgency,
  validate(listApplicationsQuerySchema),
  applicationController.listAgencyApplications
);

router.get(
  '/:id',
  authorize(Role.STUDENT, Role.AGENCY, Role.ADMIN),
  validate(applicationIdParamSchema),
  applicationController.getApplicationById
);

router.patch(
  '/:id/status',
  authorize(Role.AGENCY, Role.ADMIN),
  validate(updateApplicationStatusSchema),
  applicationController.updateApplicationStatus
);

router.get(
  '/:id/history',
  authorize(Role.STUDENT, Role.AGENCY, Role.ADMIN),
  validate(applicationIdParamSchema),
  applicationController.getApplicationHistory
);

router.delete(
  '/:id',
  authorize(Role.STUDENT),
  validate(applicationIdParamSchema),
  applicationController.withdrawApplication
);

export default router;
