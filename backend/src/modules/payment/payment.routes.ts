import { Router } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { paymentController } from './payment.controller';

const router = Router();

const createBkashSchema = z.object({
  body: z.object({
    applicationId: z.string().uuid(),
    serviceId: z.string().uuid().optional(),
    amountBdt: z.coerce.number().positive().optional(),
  }),
});

router.post(
  '/bkash/create',
  authenticate,
  authorize(Role.STUDENT),
  validate(createBkashSchema),
  paymentController.createBkashPayment
);

router.get('/bkash/callback', paymentController.bkashCallback);

export default router;
