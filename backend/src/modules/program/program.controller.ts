import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { programService } from './program.service';

export class ProgramController {
  listPrograms = asyncHandler(async (req: Request, res: Response) => {
    const result = await programService.listPrograms(req.query);
    return sendResponse(
      res,
      200,
      'Programs fetched successfully',
      result.programs,
      result.meta
    );
  });

  getProgramById = asyncHandler(async (req: Request, res: Response) => {
    const program = await programService.getProgramById(req.params.id as string);
    return sendResponse(res, 200, 'Program details fetched successfully', program);
  });

  createProgram = asyncHandler(async (req: Request, res: Response) => {
    const program = await programService.createProgram(
      req.user!.id,
      req.params.universityId as string,
      req.body
    );
    return sendResponse(res, 201, 'Program created successfully', program);
  });

  updateProgram = asyncHandler(async (req: Request, res: Response) => {
    const program = await programService.updateProgram(
      req.user!.id,
      req.params.id as string,
      req.body
    );
    return sendResponse(res, 200, 'Program updated successfully', program);
  });

  deleteProgram = asyncHandler(async (req: Request, res: Response) => {
    await programService.deleteProgram(req.user!.id, req.params.id as string);
    return sendResponse(res, 200, 'Program deleted successfully');
  });
}

export const programController = new ProgramController();
