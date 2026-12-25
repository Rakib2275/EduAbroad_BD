import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadImage, uploadDocument } from '../../middleware/upload.middleware';
import { studentController } from './student.controller';
import {
  updateStudentProfileSchema,
  createAcademicRecordSchema,
  updateAcademicRecordSchema,
  academicRecordParamSchema,
  uploadDocumentSchema,
  documentParamSchema,
  savedUniversityParamSchema,
  saveUniversityBodySchema,
} from './student.validation';

const router = Router();

router.use(authenticate, authorize(Role.STUDENT));

router.get('/me', studentController.getProfile);
router.patch(
  '/me/profile',
  validate(updateStudentProfileSchema),
  studentController.updateProfile
);
router.patch(
  '/me/profile-picture',
  uploadImage.single('file'),
  studentController.updateProfilePicture
);

router.get('/me/academics', studentController.listAcademics);
router.post(
  '/me/academics',
  validate(createAcademicRecordSchema),
  studentController.addAcademicRecord
);
router.patch(
  '/me/academics/:recordId',
  validate(updateAcademicRecordSchema),
  studentController.updateAcademicRecord
);
router.delete(
  '/me/academics/:recordId',
  validate(academicRecordParamSchema),
  studentController.deleteAcademicRecord
);

router.post(
  '/me/documents',
  uploadDocument.single('file'),
  validate(uploadDocumentSchema),
  studentController.uploadDocument
);
router.get('/me/documents', studentController.listDocuments);
router.delete(
  '/me/documents/:docId',
  validate(documentParamSchema),
  studentController.deleteDocument
);

router.get('/me/saved-universities', studentController.listSavedUniversities);
router.post(
  '/me/saved-universities/:universityId',
  validate(saveUniversityBodySchema),
  studentController.saveUniversity
);
router.delete(
  '/me/saved-universities/:universityId',
  validate(savedUniversityParamSchema),
  studentController.removeSavedUniversity
);

export default router;
