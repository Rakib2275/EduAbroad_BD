'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { RecommendedCountryCard } from '@/components/ai/RecommendedCountryCard';
import { ShapContributionChart } from '@/components/ai/ShapContributionChart';
import { GroundedExplanationBox } from '@/components/ai/GroundedExplanationBox';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { aiService } from '@/services/ai.service';

export default function RecommendationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: recommendation, isLoading } = useQuery({
    queryKey: ['ai-recommendation', id],
    queryFn: () => aiService.getById(id),
  });

  if (isLoading) {
    return <LoadingSpinner label="Loading AI report..." />;
  }

  if (!recommendation) {
    return (
      <div className="space-y-4">
        <Link
          href="/student/recommendations"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to History
        </Link>
        <p className="text-sm text-slate-500">Report not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/student/recommendations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to History
      </Link>

      <h1 className="text-2xl font-bold text-[#1E3A5F]">
        AI Eligibility Full Report
      </h1>

      <GroundedExplanationBox summary={recommendation.summary} />

      <div className="grid gap-5 md:grid-cols-3">
        {recommendation.items.map((item, idx) => (
          <RecommendedCountryCard key={item.id} item={item} rank={idx + 1} />
        ))}
      </div>

      {recommendation.items[0]?.shapExplanations && (
        <ShapContributionChart
          shapData={recommendation.items[0].shapExplanations}
        />
      )}
    </div>
  );
}
