import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { paymentService } from './payment.service';

export class PaymentController {
  createBkashPayment = asyncHandler(async (req: Request, res: Response) => {
    const result = await paymentService.createBkashPayment(req.user!.id, req.body);
    return sendResponse(res, 200, 'bKash payment session created', result);
  });

  bkashCallback = asyncHandler(async (req: Request, res: Response) => {
    const redirectUrl = await paymentService.handleBkashCallback({
      paymentID: req.query.paymentID as string | undefined,
      status: req.query.status as string | undefined,
      applicationId: req.query.applicationId as string | undefined,
    });
    return res.redirect(redirectUrl);
  });
}

export const paymentController = new PaymentController();
