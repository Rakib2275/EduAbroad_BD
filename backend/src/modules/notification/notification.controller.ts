import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { notificationService } from './notification.service';

export class NotificationController {
  listNotifications = asyncHandler(async (req: Request, res: Response) => {
    const result = await notificationService.listMyNotifications(
      req.user!.id,
      req.query
    );
    return sendResponse(
      res,
      200,
      'Notifications fetched successfully',
      {
        notifications: result.notifications,
        unreadCount: result.unreadCount,
      },
      result.meta
    );
  });

  markAsRead = asyncHandler(async (req: Request, res: Response) => {
    const notification = await notificationService.markAsRead(
      req.user!.id,
      req.params.id as string
    );
    return sendResponse(res, 200, 'Notification marked as read', notification);
  });

  markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
    const result = await notificationService.markAllAsRead(req.user!.id);
    return sendResponse(res, 200, 'All notifications marked as read', result);
  });

  deleteNotification = asyncHandler(async (req: Request, res: Response) => {
    await notificationService.deleteNotification(req.user!.id, req.params.id as string);
    return sendResponse(res, 200, 'Notification deleted successfully');
  });
}

export const notificationController = new NotificationController();
