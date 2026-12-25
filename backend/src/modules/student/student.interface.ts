import { AcademicLevel, DegreeLevel, DocumentType } from '@prisma/client';

export interface UpdateStudentProfileInput {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  currentCity?: string;
  address?: string;
  ieltsOverall?: number;
  ieltsListening?: number;
  ieltsReading?: number;
  ieltsWriting?: number;
  ieltsSpeaking?: number;
  toeflScore?: number;
  pteScore?: number;
  duolingoScore?: number;
  greScore?: number;
  gmatScore?: number;
  satScore?: number;
  moiAvailable?: boolean;
  workExperienceYears?: number;
  studyGapYears?: number;
  maxAnnualBudgetUsd?: number;
  preferredDegree?: DegreeLevel;
  preferredIntake?: string;
  bio?: string;
  preferredCountries?: Array<{
    countryId: string;
    preferredSubjects?: string[];
    priority?: number;
  }>;
}

export interface CreateAcademicRecordInput {
  level: AcademicLevel;
  institutionName: string;
  boardOrUni?: string;
  majorOrGroup?: string;
  gpaOrCgpa: number;
  scale?: number;
  passingYear: number;
  isCompleted?: boolean;
}

export interface UploadStudentDocumentInput {
  title: string;
  documentType: DocumentType;
  file: Express.Multer.File;
}
