import { Request, Response } from 'express';
import { ApplicationStatus } from '@prisma/client';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { applicationService } from './application.service';

export class ApplicationController {
  createApplication = asyncHandler(async (req: Request, res: Response) => {
    const application = await applicationService.createApplication(
      req.user!.id,
      req.body
    );
    return sendResponse(
      res,
      201,
      'Application submitted successfully',
      application
    );
  });

  listStudentApplications = asyncHandler(async (req: Request, res: Response) => {
    const { status, page, limit } = req.query as {
      status?: ApplicationStatus;
      page?: number;
      limit?: number;
    };
    const result = await applicationService.listStudentApplications(
      req.user!.id,
      status,
      Number(page) || 1,
      Number(limit) || 12
    );
    return sendResponse(
      res,
      200,
      'Student applications fetched successfully',
      result.applications,
      result.meta
    );
  });

  listAgencyApplications = asyncHandler(async (req: Request, res: Response) => {
    const { status, page, limit } = req.query as {
      status?: ApplicationStatus;
      page?: number;
      limit?: number;
    };
    const result = await applicationService.listAgencyApplications(
      req.user!.id,
      status,
      Number(page) || 1,
      Number(limit) || 12
    );
    return sendResponse(
      res,
      200,
      'Agency applications fetched successfully',
      result.applications,
      result.meta
    );
  });

  getApplicationById = asyncHandler(async (req: Request, res: Response) => {
    const application = await applicationService.getApplicationById(
      req.params.id as string,
      req.user!
    );
    return sendResponse(
      res,
      200,
      'Application details fetched successfully',
      application
    );
  });

  updateApplicationStatus = asyncHandler(async (req: Request, res: Response) => {
    const updated = await applicationService.updateApplicationStatus(
      req.params.id as string,
      req.user!,
      req.body
    );
    return sendResponse(
      res,
      200,
      'Application status updated successfully',
      updated
    );
  });

  getApplicationHistory = asyncHandler(async (req: Request, res: Response) => {
    const history = await applicationService.getApplicationHistory(
      req.params.id as string,
      req.user!
    );
    return sendResponse(
      res,
      200,
      'Application status history fetched successfully',
      history
    );
  });

  withdrawApplication = asyncHandler(async (req: Request, res: Response) => {
    await applicationService.withdrawApplication(
      req.params.id as string,
      req.user!.id,
      req.user!.studentId
    );
    return sendResponse(res, 200, 'Application withdrawn successfully');
  });
}

export const applicationController = new ApplicationController();
