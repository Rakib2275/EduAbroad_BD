from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class AcademicRecordIn(BaseModel):
    level: str
    institutionName: Optional[str] = None
    majorOrGroup: Optional[str] = None
    gpaOrCgpa: float
    scale: float = 4.0
    passingYear: Optional[int] = None


class StudentProfileIn(BaseModel):
    id: str
    ieltsOverall: Optional[float] = None
    toeflScore: Optional[int] = None
    pteScore: Optional[int] = None
    duolingoScore: Optional[int] = None
    greScore: Optional[int] = None
    gmatScore: Optional[int] = None
    moiAvailable: bool = False
    workExperienceYears: float = 0.0
    studyGapYears: float = 0.0
    maxAnnualBudgetUsd: Optional[int] = None
    preferredDegree: Optional[str] = None
    academicRecords: List[AcademicRecordIn] = Field(default_factory=list)


class EligibilityFiltersIn(BaseModel):
    targetDegree: Optional[str] = None
    targetCountryIds: Optional[List[str]] = None
    preferredSubjects: Optional[List[str]] = None
    maxAnnualBudgetUsd: Optional[int] = None
    intake: Optional[str] = None


class EligibilityCheckRequest(BaseModel):
    studentProfile: StudentProfileIn
    filters: EligibilityFiltersIn = Field(default_factory=EligibilityFiltersIn)


class CountryPreferencesIn(BaseModel):
    targetDegree: Optional[str] = None
    maxAnnualBudgetUsd: Optional[int] = None
    prPriority: bool = False
    partTimeWorkPriority: bool = False


class RecommendCountriesRequest(BaseModel):
    studentProfile: StudentProfileIn
    preferences: CountryPreferencesIn = Field(default_factory=CountryPreferencesIn)


class CompareUniversitiesRequest(BaseModel):
    studentProfile: StudentProfileIn
    universities: List[Dict[str, Any]]
    criteria: List[str] = Field(
        default_factory=lambda: ["tuition", "ranking", "eligibility", "post_study_work"]
    )


class RecommendationItemOut(BaseModel):
    universityId: Optional[str] = None
    programId: Optional[str] = None
    countryName: str
    universityName: Optional[str] = None
    programName: Optional[str] = None
    eligibilityScore: float
    matchCategory: str
    shapExplanations: Optional[Dict[str, float]] = None
    llmReasoning: Optional[str] = None
    estimatedTuition: Optional[int] = None


class AIRecommendationResponse(BaseModel):
    summary: str
    modelVersion: str
    recommendations: List[RecommendationItemOut]
