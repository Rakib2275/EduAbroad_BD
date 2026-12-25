import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { notificationController } from './notification.controller';
import {
  notificationIdParamSchema,
  listNotificationsQuerySchema,
} from './notification.validation';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  validate(listNotificationsQuerySchema),
  notificationController.listNotifications
);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch(
  '/:id/read',
  validate(notificationIdParamSchema),
  notificationController.markAsRead
);
router.delete(
  '/:id',
  validate(notificationIdParamSchema),
  notificationController.deleteNotification
);

export default router;
