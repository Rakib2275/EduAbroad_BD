import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { universityController } from './university.controller';
import { programController } from '../program/program.controller';
import { createProgramSchema } from '../program/program.validation';
import {
  listUniversitiesQuerySchema,
  universityIdParamSchema,
  createUniversitySchema,
  updateUniversitySchema,
} from './university.validation';

const router = Router();

router.get(
  '/',
  validate(listUniversitiesQuerySchema),
  universityController.listUniversities
);
router.get(
  '/:id',
  validate(universityIdParamSchema),
  universityController.getUniversityById
);
router.post(
  '/:id/sync-programs',
  validate(universityIdParamSchema),
  universityController.syncPrograms
);

router.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validate(createUniversitySchema),
  universityController.createUniversity
);

router.patch(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(updateUniversitySchema),
  universityController.updateUniversity
);

router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(universityIdParamSchema),
  universityController.deleteUniversity
);

// Add program to a university
router.post(
  '/:universityId/programs',
  authenticate,
  authorize(Role.ADMIN),
  validate(createProgramSchema),
  programController.createProgram
);

export default router;
