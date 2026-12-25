import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { visaStatisticsService } from './visa-statistics.service';

export class VisaStatisticsController {
  getAllCountryStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await visaStatisticsService.getAllCountryStats();
    return sendResponse(
      res,
      200,
      'Official country visa statistics fetched successfully',
      stats
    );
  });

  getCountryStats = asyncHandler(async (req: Request, res: Response) => {
    const result = await visaStatisticsService.getCountryStats(req.params.countryId as string);
    return sendResponse(
      res,
      200,
      'Country visa statistics fetched successfully',
      result
    );
  });

  getAgencyStats = asyncHandler(async (req: Request, res: Response) => {
    const result = await visaStatisticsService.getAgencyStats(req.params.agencyId as string);
    return sendResponse(
      res,
      200,
      'Verified agency visa statistics fetched successfully',
      result
    );
  });

  upsertCountryStat = asyncHandler(async (req: Request, res: Response) => {
    const stat = await visaStatisticsService.upsertCountryStat(
      req.user!.id,
      req.body
    );
    return sendResponse(
      res,
      201,
      'Country visa statistics saved successfully',
      stat
    );
  });

  addAgencyStat = asyncHandler(async (req: Request, res: Response) => {
    const stat = await visaStatisticsService.addAgencyStat(
      req.user!.id,
      req.params.agencyId as string,
      req.body
    );
    return sendResponse(
      res,
      201,
      'Agency visa statistics added and verified successfully',
      stat
    );
  });

  updateVisaStat = asyncHandler(async (req: Request, res: Response) => {
    const stat = await visaStatisticsService.updateVisaStat(
      req.user!.id,
      req.params.id as string,
      req.body
    );
    return sendResponse(res, 200, 'Visa statistics updated successfully', stat);
  });
}

export const visaStatisticsController = new VisaStatisticsController();
