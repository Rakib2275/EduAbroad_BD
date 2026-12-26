import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { universityService } from './university.service';

export class UniversityController {
  listUniversities = asyncHandler(async (req: Request, res: Response) => {
    const result = await universityService.listUniversities(req.query);
    return sendResponse(
      res,
      200,
      'Universities fetched successfully',
      result.universities,
      result.meta
    );
  });

  getUniversityById = asyncHandler(async (req: Request, res: Response) => {
    const university = await universityService.getUniversityById(req.params.id as string);
    return sendResponse(
      res,
      200,
      'University details fetched successfully',
      university
    );
  });

  createUniversity = asyncHandler(async (req: Request, res: Response) => {
    const university = await universityService.createUniversity(
      req.user!.id,
      req.body
    );
    return sendResponse(res, 201, 'University created successfully', university);
  });

  updateUniversity = asyncHandler(async (req: Request, res: Response) => {
    const university = await universityService.updateUniversity(
      req.user!.id,
      req.params.id as string,
      req.body
    );
    return sendResponse(res, 200, 'University updated successfully', university);
  });

  deleteUniversity = asyncHandler(async (req: Request, res: Response) => {
    await universityService.deleteUniversity(req.user!.id, req.params.id as string);
    return sendResponse(res, 200, 'University deleted successfully');
  });

  syncPrograms = asyncHandler(async (req: Request, res: Response) => {
    const force = req.query.force === 'true';
    const result = await universityService.syncUniversityPrograms(
      req.params.id as string,
      force
    );
    return sendResponse(
      res,
      200,
      result.cached
        ? 'Loaded cached university programs'
        : 'Programs synced from official university website',
      result
    );
  });
}

export const universityController = new UniversityController();
