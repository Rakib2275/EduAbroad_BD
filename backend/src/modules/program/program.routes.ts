import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { programController } from './program.controller';
import {
  listProgramsQuerySchema,
  programIdParamSchema,
  updateProgramSchema,
} from './program.validation';

const router = Router();

router.get('/', validate(listProgramsQuerySchema), programController.listPrograms);
router.get('/:id', validate(programIdParamSchema), programController.getProgramById);

router.patch(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(updateProgramSchema),
  programController.updateProgram
);

router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validate(programIdParamSchema),
  programController.deleteProgram
);

export default router;
