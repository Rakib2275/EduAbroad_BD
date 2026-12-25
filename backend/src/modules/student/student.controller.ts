import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { ApiError } from '../../utils/apiError';
import { studentService } from './student.service';

export class StudentController {
  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const profile = await studentService.getFullProfile(req.user!.id);
    return sendResponse(res, 200, 'Student profile fetched successfully', profile);
  });

  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const updated = await studentService.updateProfile(req.user!.id, req.body);
    return sendResponse(res, 200, 'Student profile updated successfully', updated);
  });

  updateProfilePicture = asyncHandler(async (req: Request, res: Response) => {
    const result = await studentService.updateProfilePicture(req.user!.id, req.file);
    return sendResponse(res, 200, 'Profile picture updated successfully', result);
  });

  listAcademics = asyncHandler(async (req: Request, res: Response) => {
    const records = await studentService.listAcademics(req.user!.id);
    return sendResponse(res, 200, 'Academic records fetched successfully', records);
  });

  addAcademicRecord = asyncHandler(async (req: Request, res: Response) => {
    const record = await studentService.addAcademicRecord(req.user!.id, req.body);
    return sendResponse(res, 201, 'Academic record added successfully', record);
  });

  updateAcademicRecord = asyncHandler(async (req: Request, res: Response) => {
    const record = await studentService.updateAcademicRecord(
      req.user!.id,
      req.params.recordId as string,
      req.body
    );
    return sendResponse(res, 200, 'Academic record updated successfully', record);
  });

  deleteAcademicRecord = asyncHandler(async (req: Request, res: Response) => {
    await studentService.deleteAcademicRecord(req.user!.id, req.params.recordId as string);
    return sendResponse(res, 200, 'Academic record deleted successfully');
  });

  uploadDocument = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw ApiError.badRequest('Document file is required');
    }
    const doc = await studentService.uploadDocument(req.user!.id, {
      title: req.body.title,
      documentType: req.body.documentType,
      file: req.file,
    });
    return sendResponse(res, 201, 'Document uploaded successfully', doc);
  });

  listDocuments = asyncHandler(async (req: Request, res: Response) => {
    const docs = await studentService.listDocuments(req.user!.id);
    return sendResponse(res, 200, 'Documents fetched successfully', docs);
  });

  deleteDocument = asyncHandler(async (req: Request, res: Response) => {
    await studentService.deleteDocument(req.user!.id, req.params.docId as string);
    return sendResponse(res, 200, 'Document deleted successfully');
  });

  listSavedUniversities = asyncHandler(async (req: Request, res: Response) => {
    const saved = await studentService.listSavedUniversities(req.user!.id);
    return sendResponse(res, 200, 'Saved universities fetched successfully', saved);
  });

  saveUniversity = asyncHandler(async (req: Request, res: Response) => {
    const saved = await studentService.saveUniversity(
      req.user!.id,
      req.params.universityId as string,
      req.body?.notes
    );
    return sendResponse(res, 201, 'University saved successfully', saved);
  });

  removeSavedUniversity = asyncHandler(async (req: Request, res: Response) => {
    await studentService.removeSavedUniversity(
      req.user!.id,
      req.params.universityId as string
    );
    return sendResponse(res, 200, 'University removed from saved list');
  });
}

export const studentController = new StudentController();
