import { prisma } from '../../config/db';
import { ApiError } from '../../utils/apiError';
import {
  uploadToCloudinary,
  uploadDocumentToCloudinary,
  deleteFromCloudinary,
} from '../../config/cloudinary';
import {
  UpdateStudentProfileInput,
  CreateAcademicRecordInput,
  UploadStudentDocumentInput,
} from './student.interface';

export class StudentService {
  private async getStudentIdByUserId(userId: string): Promise<string> {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw ApiError.notFound('Student profile not found');
    }
    return profile.id;
  }

  async getFullProfile(userId: string) {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            isEmailVerified: true,
            createdAt: true,
          },
        },
        academicRecords: { orderBy: { passingYear: 'desc' } },
        preferences: { include: { country: true }, orderBy: { priority: 'asc' } },
      },
    });

    if (!profile) {
      throw ApiError.notFound('Student profile not found');
    }

    return profile;
  }

  async updateProfile(userId: string, input: UpdateStudentProfileInput) {
    const studentId = await this.getStudentIdByUserId(userId);
    const { fullName, phone, preferredCountries, dateOfBirth, ...profileFields } = input;

    await prisma.$transaction(async (tx) => {
      if (fullName || phone) {
        await tx.user.update({
          where: { id: userId },
          data: {
            ...(fullName && { fullName }),
            ...(phone && { phone }),
          },
        });
      }

      await tx.studentProfile.update({
        where: { id: studentId },
        data: {
          ...profileFields,
          ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
        },
      });

      if (preferredCountries) {
        await tx.studentPreference.deleteMany({ where: { studentId } });
        if (preferredCountries.length > 0) {
          await tx.studentPreference.createMany({
            data: preferredCountries.map((p, index) => ({
              studentId,
              countryId: p.countryId,
              preferredSubjects: p.preferredSubjects ?? [],
              priority: p.priority ?? index + 1,
            })),
          });
        }
      }
    });

    return this.getFullProfile(userId);
  }

  async updateProfilePicture(userId: string, file?: Express.Multer.File) {
    if (!file) {
      throw ApiError.badRequest('Profile picture file is required');
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true, profilePictureId: true },
    });
    if (!profile) {
      throw ApiError.notFound('Student profile not found');
    }

    const uploaded = await uploadToCloudinary(
      file.buffer,
      'students/avatars',
      `student-${profile.id}`
    );

    if (profile.profilePictureId) {
      await deleteFromCloudinary(profile.profilePictureId).catch(() => undefined);
    }

    return prisma.studentProfile.update({
      where: { id: profile.id },
      data: {
        profilePictureUrl: uploaded.url,
        profilePictureId: uploaded.publicId,
      },
      select: {
        id: true,
        profilePictureUrl: true,
      },
    });
  }

  async listAcademics(userId: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    return prisma.academicRecord.findMany({
      where: { studentId },
      orderBy: { passingYear: 'desc' },
    });
  }

  async addAcademicRecord(userId: string, input: CreateAcademicRecordInput) {
    const studentId = await this.getStudentIdByUserId(userId);
    return prisma.academicRecord.create({
      data: {
        studentId,
        ...input,
      },
    });
  }

  async updateAcademicRecord(
    userId: string,
    recordId: string,
    input: Partial<CreateAcademicRecordInput>
  ) {
    const studentId = await this.getStudentIdByUserId(userId);
    const existing = await prisma.academicRecord.findFirst({
      where: { id: recordId, studentId },
    });
    if (!existing) {
      throw ApiError.notFound('Academic record not found');
    }

    return prisma.academicRecord.update({
      where: { id: recordId },
      data: input,
    });
  }

  async deleteAcademicRecord(userId: string, recordId: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    const existing = await prisma.academicRecord.findFirst({
      where: { id: recordId, studentId },
    });
    if (!existing) {
      throw ApiError.notFound('Academic record not found');
    }

    await prisma.academicRecord.delete({ where: { id: recordId } });
  }

  async uploadDocument(userId: string, input: UploadStudentDocumentInput) {
    const studentId = await this.getStudentIdByUserId(userId);
    const uploaded = await uploadDocumentToCloudinary(
      input.file.buffer,
      `students/${studentId}/documents`,
      input.documentType.toLowerCase()
    );

    return prisma.studentDocument.create({
      data: {
        studentId,
        title: input.title,
        documentType: input.documentType,
        fileUrl: uploaded.url,
        filePublicId: uploaded.publicId,
        mimeType: input.file.mimetype,
        fileSize: input.file.size,
      },
    });
  }

  async listDocuments(userId: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    return prisma.studentDocument.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteDocument(userId: string, docId: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    const doc = await prisma.studentDocument.findFirst({
      where: { id: docId, studentId },
    });
    if (!doc) {
      throw ApiError.notFound('Document not found');
    }

    await deleteFromCloudinary(doc.filePublicId, 'raw').catch(() => undefined);
    await deleteFromCloudinary(doc.filePublicId, 'image').catch(() => undefined);
    await prisma.studentDocument.delete({ where: { id: docId } });
  }

  async listSavedUniversities(userId: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    return prisma.savedUniversity.findMany({
      where: { studentId },
      include: {
        university: {
          include: { country: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async saveUniversity(userId: string, universityId: string, notes?: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    const uni = await prisma.university.findUnique({ where: { id: universityId } });
    if (!uni) {
      throw ApiError.notFound('University not found');
    }

    return prisma.savedUniversity.upsert({
      where: { studentId_universityId: { studentId, universityId } },
      update: { notes },
      create: { studentId, universityId, notes },
      include: { university: true },
    });
  }

  async removeSavedUniversity(userId: string, universityId: string) {
    const studentId = await this.getStudentIdByUserId(userId);
    const existing = await prisma.savedUniversity.findUnique({
      where: { studentId_universityId: { studentId, universityId } },
    });
    if (!existing) {
      throw ApiError.notFound('Saved university not found');
    }

    await prisma.savedUniversity.delete({
      where: { studentId_universityId: { studentId, universityId } },
    });
  }
}

export const studentService = new StudentService();
