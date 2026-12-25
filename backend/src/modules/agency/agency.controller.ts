import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { ApiError } from '../../utils/apiError';
import { agencyService } from './agency.service';

export class AgencyController {
  listApprovedAgencies = asyncHandler(async (req: Request, res: Response) => {
    const result = await agencyService.listApprovedAgencies(req.query);
    return sendResponse(
      res,
      200,
      'Approved agencies fetched successfully',
      result.agencies,
      result.meta
    );
  });

  getPublicAgencyById = asyncHandler(async (req: Request, res: Response) => {
    const agency = await agencyService.getPublicAgencyById(req.params.id as string);
    return sendResponse(res, 200, 'Agency details fetched successfully', agency);
  });

  getOwnProfile = asyncHandler(async (req: Request, res: Response) => {
    const agency = await agencyService.getOwnProfile(req.user!.id);
    return sendResponse(res, 200, 'Agency profile fetched successfully', agency);
  });

  updateOwnProfile = asyncHandler(async (req: Request, res: Response) => {
    const files = req.files as
      | { logo?: Express.Multer.File[]; cover?: Express.Multer.File[] }
      | undefined;
    const updated = await agencyService.updateOwnProfile(req.user!.id, req.body, files);
    return sendResponse(res, 200, 'Agency profile updated successfully', updated);
  });

  uploadDocument = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw ApiError.badRequest('Verification document file is required');
    }
    const doc = await agencyService.uploadVerificationDocument(req.user!.id, {
      title: req.body.title,
      documentType: req.body.documentType,
      file: req.file,
    });
    return sendResponse(res, 201, 'Verification document uploaded successfully', doc);
  });

  listOwnServices = asyncHandler(async (req: Request, res: Response) => {
    const services = await agencyService.listOwnServices(req.user!.id);
    return sendResponse(res, 200, 'Agency services fetched successfully', services);
  });

  addService = asyncHandler(async (req: Request, res: Response) => {
    const service = await agencyService.addService(req.user!.id, req.body);
    return sendResponse(res, 201, 'Service added successfully', service);
  });

  updateService = asyncHandler(async (req: Request, res: Response) => {
    const service = await agencyService.updateService(
      req.user!.id,
      req.params.serviceId as string,
      req.body
    );
    return sendResponse(res, 200, 'Service updated successfully', service);
  });

  deleteService = asyncHandler(async (req: Request, res: Response) => {
    await agencyService.deleteService(req.user!.id, req.params.serviceId as string);
    return sendResponse(res, 200, 'Service deleted successfully');
  });

  getOwnStatistics = asyncHandler(async (req: Request, res: Response) => {
    const stats = await agencyService.getOwnStatistics(req.user!.id);
    return sendResponse(res, 200, 'Agency visa statistics fetched successfully', stats);
  });

  getDashboard = asyncHandler(async (req: Request, res: Response) => {
    const kpis = await agencyService.getDashboardKpis(req.user!.id);
    return sendResponse(res, 200, 'Agency dashboard KPIs fetched successfully', kpis);
  });
}

export const agencyController = new AgencyController();
