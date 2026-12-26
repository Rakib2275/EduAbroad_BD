import { Globe, CheckCircle2 } from 'lucide-react';
import { AIRecommendationItem } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrencyUsd } from '@/lib/utils';

export function RecommendedCountryCard({
  item,
  rank,
}: {
  item: AIRecommendationItem;
  rank: number;
}) {
  return (
    <Card className="border-slate-200/90 transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3A5F] text-xs font-bold text-white">
              #{rank}
            </span>
            <div>
              <h4 className="flex items-center gap-1.5 font-semibold text-slate-900">
                <Globe className="h-4 w-4 text-[#2E75B6]" />
                {item.countryName}
              </h4>
              {item.universityName && (
                <p className="text-xs text-slate-500">
                  {item.universityName}
                  {item.programName ? ` • ${item.programName}` : ''}
                </p>
              )}
            </div>
          </div>
          <StatusBadge status={item.matchCategory} />
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-600">Match Score</span>
            <span className="font-bold text-[#1E3A5F]">
              {Math.round(item.eligibilityScore)} / 100
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2E75B6] to-[#1E3A5F]"
              style={{ width: `${Math.min(100, Math.max(0, item.eligibilityScore))}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Weighted: 35% Academic • 25% Budget • 20% Subject • 20% Preference
          </p>
        </div>

        {item.estimatedTuition !== undefined && item.estimatedTuition !== null && (
          <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
            <span className="text-slate-500">Estimated Annual Tuition</span>
            <span className="font-semibold text-slate-800">
              {formatCurrencyUsd(item.estimatedTuition)}
            </span>
          </div>
        )}

        {item.llmReasoning && (
          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{item.llmReasoning}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
