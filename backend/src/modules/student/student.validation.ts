import { z } from 'zod';
import { AcademicLevel, DegreeLevel, DocumentType } from '@prisma/client';

export const updateStudentProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(100).optional(),
    phone: z.string().min(8).max(20).optional(),
    dateOfBirth: z.string().datetime().optional(),
    gender: z.string().max(30).optional(),
    nationality: z.string().max(60).optional(),
    currentCity: z.string().max(80).optional(),
    address: z.string().max(300).optional(),
    ieltsOverall: z.number().min(0).max(9).optional(),
    ieltsListening: z.number().min(0).max(9).optional(),
    ieltsReading: z.number().min(0).max(9).optional(),
    ieltsWriting: z.number().min(0).max(9).optional(),
    ieltsSpeaking: z.number().min(0).max(9).optional(),
    toeflScore: z.number().int().min(0).max(120).optional(),
    pteScore: z.number().int().min(10).max(90).optional(),
    duolingoScore: z.number().int().min(10).max(160).optional(),
    greScore: z.number().int().min(260).max(340).optional(),
    gmatScore: z.number().int().min(200).max(800).optional(),
    satScore: z.number().int().min(400).max(1600).optional(),
    moiAvailable: z.boolean().optional(),
    workExperienceYears: z.number().min(0).max(50).optional(),
    studyGapYears: z.number().min(0).max(30).optional(),
    maxAnnualBudgetUsd: z.number().int().min(0).max(200000).optional(),
    preferredDegree: z.nativeEnum(DegreeLevel).optional(),
    preferredIntake: z.string().max(50).optional(),
    bio: z.string().max(1500).optional(),
    preferredCountries: z
      .array(
        z.object({
          countryId: z.string().uuid(),
          preferredSubjects: z.array(z.string()).optional(),
          priority: z.number().int().min(1).max(10).optional(),
        })
      )
      .optional(),
  }),
});

export const createAcademicRecordSchema = z.object({
  body: z.object({
    level: z.nativeEnum(AcademicLevel),
    institutionName: z.string().min(2).max(200),
    boardOrUni: z.string().max(150).optional(),
    majorOrGroup: z.string().max(150).optional(),
    gpaOrCgpa: z.number().min(0).max(10),
    scale: z.number().min(1).max(10).default(5.0),
    passingYear: z.number().int().min(1980).max(2035),
    isCompleted: z.boolean().default(true),
  }),
});

export const updateAcademicRecordSchema = z.object({
  params: z.object({
    recordId: z.string().uuid(),
  }),
  body: createAcademicRecordSchema.shape.body.partial(),
});

export const academicRecordParamSchema = z.object({
  params: z.object({
    recordId: z.string().uuid(),
  }),
});

export const uploadDocumentSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(150),
    documentType: z.nativeEnum(DocumentType),
  }),
});

export const documentParamSchema = z.object({
  params: z.object({
    docId: z.string().uuid(),
  }),
});

export const savedUniversityParamSchema = z.object({
  params: z.object({
    universityId: z.string().uuid(),
  }),
});

export const saveUniversityBodySchema = z.object({
  params: z.object({
    universityId: z.string().uuid(),
  }),
  body: z
    .object({
      notes: z.string().max(500).optional(),
    })
    .optional(),
});
