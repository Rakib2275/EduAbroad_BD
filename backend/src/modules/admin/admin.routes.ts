import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadCsv } from '../../middleware/upload.middleware';
import { adminController } from './admin.controller';
import {
  idParamSchema,
  adminUsersQuerySchema,
  suspendUserSchema,
  adminAgenciesQuerySchema,
  rejectAgencySchema,
  suspendAgencySchema,
  adminApplicationsQuerySchema,
  adminReviewsQuerySchema,
  moderateReviewSchema,
} from './admin.validation';

const router = Router();

router.use(authenticate, authorize(Role.ADMIN));

router.get('/dashboard', adminController.getDashboard);

router.get('/users', validate(adminUsersQuerySchema), adminController.listUsers);
router.patch(
  '/users/:id/suspend',
  validate(suspendUserSchema),
  adminController.suspendUser
);

router.get(
  '/agencies',
  validate(adminAgenciesQuerySchema),
  adminController.listAgencies
);
router.patch(
  '/agencies/:id/approve',
  validate(idParamSchema),
  adminController.approveAgency
);
router.patch(
  '/agencies/:id/reject',
  validate(rejectAgencySchema),
  adminController.rejectAgency
);
router.patch(
  '/agencies/:id/suspend',
  validate(suspendAgencySchema),
  adminController.suspendAgency
);

router.get(
  '/applications',
  validate(adminApplicationsQuerySchema),
  adminController.listApplications
);

router.get(
  '/reviews',
  validate(adminReviewsQuerySchema),
  adminController.listReviews
);
router.patch(
  '/reviews/:id/moderate',
  validate(moderateReviewSchema),
  adminController.moderateReview
);

router.get('/audit-logs', adminController.getAuditLogs);
router.get('/reports', adminController.getReports);
router.post(
  '/universities/import-csv',
  uploadCsv.single('file'),
  adminController.importUniversitiesCsv
);
router.post(
  '/programs/import-csv',
  uploadCsv.single('file'),
  adminController.importProgramsCsv
);
router.post(
  '/countries/import-csv',
  uploadCsv.single('file'),
  adminController.importCountriesCsv
);

export default router;
