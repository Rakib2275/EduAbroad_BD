import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { ApiError } from '../../utils/apiError';
import { adminService } from './admin.service';

export class AdminController {
  getDashboard = asyncHandler(async (_req: Request, res: Response) => {
    const kpis = await adminService.getDashboardKpis();
    return sendResponse(res, 200, 'Admin dashboard KPIs fetched successfully', kpis);
  });

  listUsers = asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listUsers(req.query);
    return sendResponse(res, 200, 'Users fetched successfully', result.users, result.meta);
  });

  suspendUser = asyncHandler(async (req: Request, res: Response) => {
    const updated = await adminService.toggleSuspendUser(
      req.user!.id,
      req.params.id as string,
      req.body.suspend,
      req.body.reason,
      req.ip
    );
    return sendResponse(res, 200, 'User status updated successfully', updated);
  });

  listAgencies = asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listAgencies(req.query);
    return sendResponse(
      res,
      200,
      'Agencies fetched successfully',
      result.agencies,
      result.meta
    );
  });

  approveAgency = asyncHandler(async (req: Request, res: Response) => {
    const agency = await adminService.approveAgency(
      req.user!.id,
      req.params.id as string,
      req.ip
    );
    return sendResponse(res, 200, 'Agency approved successfully', agency);
  });

  rejectAgency = asyncHandler(async (req: Request, res: Response) => {
    const agency = await adminService.rejectAgency(
      req.user!.id,
      req.params.id as string,
      req.body.reason,
      req.ip
    );
    return sendResponse(res, 200, 'Agency rejected successfully', agency);
  });

  suspendAgency = asyncHandler(async (req: Request, res: Response) => {
    const agency = await adminService.suspendAgency(
      req.user!.id,
      req.params.id as string,
      req.body?.reason,
      req.ip
    );
    return sendResponse(res, 200, 'Agency suspended successfully', agency);
  });

  listApplications = asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listAllApplications(req.query);
    return sendResponse(
      res,
      200,
      'Platform applications fetched successfully',
      result.applications,
      result.meta
    );
  });

  listReviews = asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listAllReviews(req.query);
    return sendResponse(
      res,
      200,
      'Reviews fetched successfully',
      result.reviews,
      result.meta
    );
  });

  moderateReview = asyncHandler(async (req: Request, res: Response) => {
    const review = await adminService.moderateReview(
      req.user!.id,
      req.params.id as string,
      req.body.status,
      req.body.reason,
      req.ip
    );
    return sendResponse(res, 200, 'Review moderated successfully', review);
  });

  getAuditLogs = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 30;
    const result = await adminService.getAuditLogs(page, limit);
    return sendResponse(
      res,
      200,
      'Audit logs fetched successfully',
      result.logs,
      result.meta
    );
  });

  getReports = asyncHandler(async (_req: Request, res: Response) => {
    const reports = await adminService.getPlatformReports();
    return sendResponse(
      res,
      200,
      'Platform analytics report generated successfully',
      reports
    );
  });

  importUniversitiesCsv = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw ApiError.badRequest('Please upload a .csv file');
    }
    const result = await adminService.importUniversitiesFromCsv(
      req.user!.id,
      req.file.buffer,
      req.ip
    );
    return sendResponse(
      res,
      200,
      'Universities imported from CSV successfully',
      result
    );
  });

  importProgramsCsv = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw ApiError.badRequest('Please upload a .csv file');
    }
    const result = await adminService.importProgramsFromCsv(
      req.user!.id,
      req.file.buffer,
      req.ip
    );
    return sendResponse(
      res,
      200,
      'Programs imported from CSV successfully',
      result
    );
  });

  importCountriesCsv = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw ApiError.badRequest('Please upload a .csv file');
    }
    const result = await adminService.importCountriesFromCsv(
      req.user!.id,
      req.file.buffer,
      req.ip
    );
    return sendResponse(
      res,
      200,
      'Countries imported from CSV successfully',
      result
    );
  });
}

export const adminController = new AdminController();
