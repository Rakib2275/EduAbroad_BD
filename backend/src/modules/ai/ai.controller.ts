import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { aiService } from './ai.service';

export class AIController {
  eligibilityCheck = asyncHandler(async (req: Request, res: Response) => {
    const result = await aiService.runEligibilityCheck(req.user!.id, req.body);
    return sendResponse(
      res,
      200,
      'AI eligibility check completed successfully',
      result
    );
  });

  recommendCountries = asyncHandler(async (req: Request, res: Response) => {
    const result = await aiService.recommendCountries(req.user!.id, req.body);
    return sendResponse(
      res,
      200,
      'AI country recommendations generated successfully',
      result
    );
  });

  compareUniversities = asyncHandler(async (req: Request, res: Response) => {
    const result = await aiService.compareUniversities(req.user!.id, req.body);
    return sendResponse(
      res,
      200,
      'AI university comparison completed successfully',
      result
    );
  });

  listRecommendations = asyncHandler(async (req: Request, res: Response) => {
    const list = await aiService.listRecommendations(req.user!.id);
    return sendResponse(
      res,
      200,
      'AI recommendation history fetched successfully',
      list
    );
  });

  getRecommendationById = asyncHandler(async (req: Request, res: Response) => {
    const item = await aiService.getRecommendationById(req.user!.id, req.params.id as string);
    return sendResponse(
      res,
      200,
      'AI recommendation details fetched successfully',
      item
    );
  });

  deleteRecommendation = asyncHandler(async (req: Request, res: Response) => {
    await aiService.deleteRecommendation(req.user!.id, req.params.id as string);
    return sendResponse(res, 200, 'AI recommendation deleted successfully');
  });
}

export const aiController = new AIController();
