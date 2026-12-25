import { AIRequestType, Prisma } from '@prisma/client';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import { ApiError } from '../../utils/apiError';
import {
  EligibilityCheckInput,
  RecommendCountriesInput,
  CompareUniversitiesInput,
  AIServiceRecommendationItem,
} from './ai.interface';

export class AIService {
  private async getStudentContext(userId: string) {
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      include: {
        academicRecords: { orderBy: { passingYear: 'desc' } },
        preferences: { include: { country: true } },
      },
    });
    if (!student) {
      throw ApiError.notFound('Student profile not found');
    }
    return student;
  }

  private async callFastApiService<T>(
    endpoint: string,
    payload: Record<string, unknown>
  ): Promise<T> {
    const url = `${env.AI_SERVICE_URL.replace(/\/$/, '')}${endpoint}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(env.AI_SERVICE_TIMEOUT_MS),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'AI service error');
        throw new ApiError(
          response.status >= 500 ? 502 : response.status,
          `AI Service error: ${errorText}`
        );
      }

      return (await response.json()) as T;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(
        503,
        'AI Recommendation Service is currently unavailable. Please try again shortly.'
      );
    }
  }

  async runEligibilityCheck(userId: string, input: EligibilityCheckInput) {
    const student = await this.getStudentContext(userId);

    const payload = {
      studentProfile: {
        id: student.id,
        ieltsOverall: student.ieltsOverall,
        toeflScore: student.toeflScore,
        pteScore: student.pteScore,
        duolingoScore: student.duolingoScore,
        greScore: student.greScore,
        gmatScore: student.gmatScore,
        moiAvailable: student.moiAvailable,
        workExperienceYears: student.workExperienceYears,
        studyGapYears: student.studyGapYears,
        maxAnnualBudgetUsd: input.maxAnnualBudgetUsd ?? student.maxAnnualBudgetUsd,
        preferredDegree: input.targetDegree ?? student.preferredDegree,
        academicRecords: student.academicRecords,
      },
      filters: input,
    };

    const aiResponse = await this.callFastApiService<{
      summary?: string;
      modelVersion?: string;
      recommendations?: AIServiceRecommendationItem[];
    }>('/api/v1/eligibility-check', payload);

    const items = aiResponse.recommendations ?? [];

    const saved = await prisma.aIRecommendation.create({
      data: {
        studentId: student.id,
        requestType: AIRequestType.ELIGIBILITY_CHECK,
        inputSnapshot: payload as unknown as Prisma.InputJsonValue,
        summary: aiResponse.summary ?? 'AI Eligibility Check completed',
        rawResponse: aiResponse as unknown as Prisma.InputJsonValue,
        modelVersion: aiResponse.modelVersion ?? 'v1',
        items: {
          create: items.map((item, idx) => ({
            universityId: item.universityId ?? null,
            programId: item.programId ?? null,
            countryName: item.countryName,
            universityName: item.universityName ?? null,
            programName: item.programName ?? null,
            eligibilityScore: item.eligibilityScore,
            matchCategory: item.matchCategory,
            shapExplanations: item.shapExplanations
              ? (item.shapExplanations as Prisma.InputJsonValue)
              : undefined,
            llmReasoning: item.llmReasoning ?? null,
            estimatedTuition: item.estimatedTuition ?? null,
            rankOrder: idx + 1,
          })),
        },
      },
      include: {
        items: { orderBy: { rankOrder: 'asc' } },
      },
    });

    return saved;
  }

  async recommendCountries(userId: string, input: RecommendCountriesInput) {
    const student = await this.getStudentContext(userId);

    const payload = {
      studentProfile: {
        id: student.id,
        ieltsOverall: student.ieltsOverall,
        maxAnnualBudgetUsd: input.maxAnnualBudgetUsd ?? student.maxAnnualBudgetUsd,
        preferredDegree: input.targetDegree ?? student.preferredDegree,
        academicRecords: student.academicRecords,
      },
      preferences: input,
    };

    const aiResponse = await this.callFastApiService<{
      summary?: string;
      modelVersion?: string;
      recommendations?: AIServiceRecommendationItem[];
    }>('/api/v1/recommend-countries', payload);

    const items = aiResponse.recommendations ?? [];

    const saved = await prisma.aIRecommendation.create({
      data: {
        studentId: student.id,
        requestType: AIRequestType.COUNTRY_RECOMMENDATION,
        inputSnapshot: payload as unknown as Prisma.InputJsonValue,
        summary: aiResponse.summary ?? 'Country recommendations generated',
        rawResponse: aiResponse as unknown as Prisma.InputJsonValue,
        modelVersion: aiResponse.modelVersion ?? 'v1',
        items: {
          create: items.map((item, idx) => ({
            countryName: item.countryName,
            eligibilityScore: item.eligibilityScore,
            matchCategory: item.matchCategory,
            shapExplanations: item.shapExplanations
              ? (item.shapExplanations as Prisma.InputJsonValue)
              : undefined,
            llmReasoning: item.llmReasoning ?? null,
            estimatedTuition: item.estimatedTuition ?? null,
            rankOrder: idx + 1,
          })),
        },
      },
      include: {
        items: { orderBy: { rankOrder: 'asc' } },
      },
    });

    return saved;
  }

  async compareUniversities(userId: string, input: CompareUniversitiesInput) {
    const student = await this.getStudentContext(userId);

    const universities = await prisma.university.findMany({
      where: { id: { in: input.universityIds } },
      include: {
        country: true,
        programs: {
          ...(input.programIds && input.programIds.length > 0
            ? { where: { id: { in: input.programIds } } }
            : {}),
          include: { admissionRequirement: true },
        },
      },
    });

    if (universities.length < 2) {
      throw ApiError.badRequest('At least 2 valid universities are required for comparison');
    }

    const payload = {
      studentProfile: {
        id: student.id,
        ieltsOverall: student.ieltsOverall,
        maxAnnualBudgetUsd: student.maxAnnualBudgetUsd,
        academicRecords: student.academicRecords,
      },
      universities,
      criteria: input.criteria ?? ['tuition', 'ranking', 'eligibility', 'post_study_work'],
    };

    const aiResponse = await this.callFastApiService<{
      summary?: string;
      modelVersion?: string;
      recommendations?: AIServiceRecommendationItem[];
    }>('/api/v1/compare-universities', payload);

    const items = aiResponse.recommendations ?? [];

    const saved = await prisma.aIRecommendation.create({
      data: {
        studentId: student.id,
        requestType: AIRequestType.UNIVERSITY_COMPARISON,
        inputSnapshot: {
          universityIds: input.universityIds,
          criteria: payload.criteria,
        } as Prisma.InputJsonValue,
        summary: aiResponse.summary ?? 'University comparison completed',
        rawResponse: aiResponse as unknown as Prisma.InputJsonValue,
        modelVersion: aiResponse.modelVersion ?? 'v1',
        items: {
          create: items.map((item, idx) => ({
            universityId: item.universityId ?? null,
            programId: item.programId ?? null,
            countryName: item.countryName,
            universityName: item.universityName ?? null,
            programName: item.programName ?? null,
            eligibilityScore: item.eligibilityScore,
            matchCategory: item.matchCategory,
            llmReasoning: item.llmReasoning ?? null,
            estimatedTuition: item.estimatedTuition ?? null,
            rankOrder: idx + 1,
          })),
        },
      },
      include: {
        items: { orderBy: { rankOrder: 'asc' } },
      },
    });

    return saved;
  }

  async listRecommendations(userId: string) {
    const student = await this.getStudentContext(userId);
    return prisma.aIRecommendation.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        requestType: true,
        summary: true,
        modelVersion: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    });
  }

  async getRecommendationById(userId: string, id: string) {
    const student = await this.getStudentContext(userId);
    const recommendation = await prisma.aIRecommendation.findFirst({
      where: { id, studentId: student.id },
      include: {
        items: {
          orderBy: { rankOrder: 'asc' },
          include: {
            university: { select: { id: true, name: true, slug: true, city: true } },
            program: { select: { id: true, name: true, degreeLevel: true } },
          },
        },
      },
    });

    if (!recommendation) {
      throw ApiError.notFound('AI recommendation not found');
    }

    return recommendation;
  }

  async deleteRecommendation(userId: string, id: string) {
    const student = await this.getStudentContext(userId);
    const existing = await prisma.aIRecommendation.findFirst({
      where: { id, studentId: student.id },
    });
    if (!existing) {
      throw ApiError.notFound('AI recommendation not found');
    }

    await prisma.aIRecommendation.delete({ where: { id } });
  }
}

export const aiService = new AIService();
