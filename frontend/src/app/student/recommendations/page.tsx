'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { History, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { aiService } from '@/services/ai.service';
import { formatDate } from '@/lib/utils';

export default function StudentRecommendationsHistoryPage() {
  const { data: history, isLoading } = useQuery({
    queryKey: ['ai-recommendations'],
    queryFn: aiService.listHistory,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Saved AI Recommendation History
        </h1>
        <p className="text-sm text-slate-500">
          Revisit your past eligibility checks and SHAP explanations.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading AI recommendation history..." />
      ) : !history?.length ? (
        <EmptyState
          title="No AI recommendations yet"
          description="Run an eligibility check to generate your first AI report."
          actionLabel="Run AI Check"
          actionHref="/student/ai-eligibility"
        />
      ) : (
        <div className="space-y-4">
          {history.map((run) => (
            <Card key={run.id}>
              <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <History className="h-3.5 w-3.5 text-[#2E75B6]" />
                    <span>{formatDate(run.createdAt)}</span>
                    <span>•</span>
                    <span className="font-medium text-[#1E3A5F]">
                      {run.requestType.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{run.summary}</p>
                </div>
                <Link
                  href={`/student/recommendations/${run.id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#2E75B6] hover:text-[#1E3A5F]"
                >
                  Full Report <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
