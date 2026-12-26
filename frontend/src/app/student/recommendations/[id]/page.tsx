'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RecommendedCountryCard } from '@/components/ai/RecommendedCountryCard';
import { ShapContributionChart } from '@/components/ai/ShapContributionChart';
import { GroundedExplanationBox } from '@/components/ai/GroundedExplanationBox';
import { MOCK_AI_RECOMMENDATION } from '@/data/mockData';

export default function RecommendationDetailPage() {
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

      <GroundedExplanationBox summary={MOCK_AI_RECOMMENDATION.summary} />

      <div className="grid gap-5 md:grid-cols-3">
        {MOCK_AI_RECOMMENDATION.items.map((item, idx) => (
          <RecommendedCountryCard key={item.id} item={item} rank={idx + 1} />
        ))}
      </div>

      <ShapContributionChart
        shapData={MOCK_AI_RECOMMENDATION.items[0].shapExplanations}
      />
    </div>
  );
}
