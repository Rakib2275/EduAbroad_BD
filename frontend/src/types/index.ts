export type Role = 'ADMIN' | 'AGENCY' | 'STUDENT';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';
export type AgencyStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type AcademicLevel =
  | 'SSC'
  | 'HSC'
  | 'O_LEVEL'
  | 'A_LEVEL'
  | 'DIPLOMA'
  | 'BSC'
  | 'MSC';
export type DegreeLevel =
  | 'FOUNDATION'
  | 'DIPLOMA'
  | 'BACHELOR'
  | 'MASTER'
  | 'PHD';
export type DocumentType =
  | 'TRANSCRIPT'
  | 'CERTIFICATE'
  | 'PASSPORT'
  | 'IELTS_TRF'
  | 'CV'
  | 'SOP'
  | 'RECOMMENDATION_LETTER'
  | 'TRADE_LICENSE'
  | 'TIN_CERTIFICATE'
  | 'AUTHORIZATION_LETTER'
  | 'OTHER';
export type ApplicationStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'WITHDRAWN';
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'HIDDEN' | 'FLAGGED';
export type VisaStatScope = 'COUNTRY' | 'AGENCY';
export type VerificationStatus = 'UNVERIFIED' | 'VERIFIED' | 'DISPUTED';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  errors?: Array<{ field?: string; message: string }>;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
  role: Role;
  status: UserStatus;
  isEmailVerified: boolean;
  studentId?: string | null;
  agency?: {
    id: string;
    name: string;
    slug?: string;
    status: AgencyStatus;
  } | null;
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  level: AcademicLevel;
  institutionName: string;
  boardOrUni?: string | null;
  majorOrGroup?: string | null;
  gpaOrCgpa: number;
  scale: number;
  passingYear: number;
  isCompleted: boolean;
}

export interface StudentDocument {
  id: string;
  studentId: string;
  title: string;
  documentType: DocumentType;
  fileUrl: string;
  filePublicId: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  nationality: string;
  currentCity?: string | null;
  address?: string | null;
  profilePictureUrl?: string | null;
  ieltsOverall?: number | null;
  ieltsListening?: number | null;
  ieltsReading?: number | null;
  ieltsWriting?: number | null;
  ieltsSpeaking?: number | null;
  toeflScore?: number | null;
  pteScore?: number | null;
  duolingoScore?: number | null;
  greScore?: number | null;
  gmatScore?: number | null;
  moiAvailable: boolean;
  workExperienceYears: number;
  studyGapYears: number;
  maxAnnualBudgetUsd?: number | null;
  preferredDegree?: DegreeLevel | null;
  preferredIntake?: string | null;
  bio?: string | null;
  user?: AuthUser;
  academicRecords?: AcademicRecord[];
  preferences?: Array<{
    id: string;
    countryId: string;
    preferredSubjects: string[];
    priority: number;
    country: Country;
  }>;
}

export interface Country {
  id: string;
  name: string;
  code: string;
  region?: string | null;
  currency: string;
  avgTuitionMinUsd?: number | null;
  avgTuitionMaxUsd?: number | null;
  avgLivingCostMonthUsd?: number | null;
  postStudyWorkYears?: number | null;
  partTimeWorkHoursWeek?: number | null;
  prPathwayAvailable: boolean;
  description?: string | null;
  flagUrl?: string | null;
  isActive: boolean;
  visaStatistics?: VisaStatistics[];
  _count?: { universities: number };
}

export interface AdmissionRequirement {
  id: string;
  programId: string;
  minCgpa?: number | null;
  cgpaScale: number;
  minSscGpa?: number | null;
  minHscGpa?: number | null;
  minIeltsOverall?: number | null;
  minIeltsBand?: number | null;
  minToefl?: number | null;
  minPte?: number | null;
  minDuolingo?: number | null;
  moiAccepted: boolean;
  maxStudyGapYears?: number | null;
  minWorkExpYears: number;
  greRequired: boolean;
  minGre?: number | null;
  requiredDocuments: string[];
  additionalNotes?: string | null;
}

export interface UniversityProgram {
  id: string;
  universityId: string;
  name: string;
  degreeLevel: DegreeLevel;
  subjectArea: string;
  durationMonths: number;
  tuitionFeeUsd: number;
  applicationFeeUsd?: number | null;
  intakes: string[];
  deliveryMode: string;
  scholarshipInfo?: string | null;
  university?: University;
  admissionRequirement?: AdmissionRequirement | null;
}

export interface University {
  id: string;
  countryId: string;
  name: string;
  slug: string;
  city: string;
  qsRanking?: number | null;
  timesRanking?: number | null;
  tuitionMinUsd?: number | null;
  tuitionMaxUsd?: number | null;
  acceptanceRate?: number | null;
  isPublic: boolean;
  website?: string | null;
  logoUrl?: string | null;
  description?: string | null;
  scholarshipAvailable: boolean;
  country?: Country;
  programs?: UniversityProgram[];
  _count?: { programs: number };
}

export interface AgencyServiceItem {
  id: string;
  agencyId: string;
  destinationCountryId?: string | null;
  title: string;
  description?: string | null;
  feeBdt?: number | null;
  estimatedDays?: number | null;
  isActive: boolean;
}

export interface Agency {
  id: string;
  userId: string;
  name: string;
  slug: string;
  registrationNumber?: string | null;
  establishedYear?: number | null;
  description?: string | null;
  tagline?: string | null;
  email: string;
  phone: string;
  website?: string | null;
  officeAddress: string;
  city: string;
  logoUrl?: string | null;
  coverUrl?: string | null;
  supportedCountries: string[];
  serviceFeeMinBdt?: number | null;
  serviceFeeMaxBdt?: number | null;
  status: AgencyStatus;
  rejectionReason?: string | null;
  averageRating: number;
  totalReviews: number;
  isFeatured: boolean;
  services?: AgencyServiceItem[];
  visaStatistics?: VisaStatistics[];
  user?: {
    id: string;
    fullName: string;
    email: string;
    status: UserStatus;
  };
  documents?: Array<{
    id: string;
    title: string;
    documentType: DocumentType;
    fileUrl: string;
    isVerified: boolean;
    createdAt: string;
  }>;
}

export interface VisaStatistics {
  id: string;
  scope: VisaStatScope;
  countryId: string;
  agencyId?: string | null;
  reportingPeriod: string;
  year: number;
  totalApplications: number;
  approvedCount: number;
  refusedCount: number;
  pendingCount: number;
  approvalRate: number;
  refusalRate: number;
  sourceName: string;
  sourceUrl?: string | null;
  evidenceFileUrl?: string | null;
  verificationStatus: VerificationStatus;
  notes?: string | null;
  country?: { id: string; name: string; code: string; flagUrl?: string | null };
  agency?: { id: string; name: string; slug: string };
}

export interface ApplicationStatusHistory {
  id: string;
  applicationId: string;
  fromStatus?: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedById: string;
  changedByRole: Role;
  remarks?: string | null;
  createdAt: string;
}

export interface Application {
  id: string;
  referenceCode: string;
  studentId: string;
  agencyId: string;
  countryId: string;
  universityId?: string | null;
  programId?: string | null;
  intake: string;
  status: ApplicationStatus;
  documentShareConsent: boolean;
  studentNotes?: string | null;
  agencyNotes?: string | null;
  submittedAt: string;
  updatedAt: string;
  student?: StudentProfile;
  agency?: Agency;
  country?: Country;
  university?: University | null;
  program?: UniversityProgram | null;
  documents?: Array<{ id: string; document: StudentDocument }>;
  statusHistory?: ApplicationStatusHistory[];
  review?: AgencyReview | null;
}

export interface AgencyReview {
  id: string;
  agencyId: string;
  studentId: string;
  rating: number;
  title?: string | null;
  comment: string;
  isVerifiedClient: boolean;
  status: ReviewStatus;
  createdAt: string;
  student?: {
    id: string;
    profilePictureUrl?: string | null;
    user?: { fullName: string };
  };
  response?: {
    id: string;
    message: string;
    createdAt: string;
  } | null;
}

export interface AIRecommendationItem {
  id: string;
  universityId?: string | null;
  programId?: string | null;
  countryName: string;
  universityName?: string | null;
  programName?: string | null;
  eligibilityScore: number;
  matchCategory: string;
  shapExplanations?: Record<string, number> | null;
  llmReasoning?: string | null;
  estimatedTuition?: number | null;
  rankOrder: number;
  university?: { id: string; name: string; slug: string; city: string } | null;
  program?: { id: string; name: string; degreeLevel: DegreeLevel } | null;
}

export interface AIRecommendation {
  id: string;
  studentId: string;
  requestType:
    | 'ELIGIBILITY_CHECK'
    | 'COUNTRY_RECOMMENDATION'
    | 'UNIVERSITY_COMPARISON';
  summary?: string | null;
  modelVersion?: string | null;
  createdAt: string;
  items: AIRecommendationItem[];
  _count?: { items: number };
}

export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
