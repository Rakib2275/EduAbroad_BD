import Link from 'next/link';
import { Award, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { University } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrencyUsd } from '@/lib/utils';

export function UniversityCard({ university }: { university: University }) {
  return (
    <Card className="group flex flex-col justify-between transition-all hover:border-[#2E75B6]/50 hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-medium text-[#2E75B6]">
              {university.country?.name}
            </span>
            <h3 className="mt-0.5 text-base font-semibold text-slate-900 group-hover:text-[#1E3A5F]">
              {university.name}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              {university.city}
            </p>
          </div>
          {university.qsRanking && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <Award className="h-3.5 w-3.5 text-amber-500" />
              QS #{university.qsRanking}
            </span>
          )}
        </div>

        {university.description && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-600">
            {university.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
            {university.isPublic ? 'Public University' : 'Private University'}
          </span>
          {university.scholarshipAvailable && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              <Sparkles className="h-3 w-3" /> Scholarships
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
          <div>
            <span className="text-slate-400">Annual Tuition</span>
            <p className="font-semibold text-slate-800">
              {formatCurrencyUsd(university.tuitionMinUsd)} –{' '}
              {formatCurrencyUsd(university.tuitionMaxUsd)}
            </p>
          </div>
          <Link
            href={`/universities/${university.id}`}
            className="inline-flex items-center gap-1 font-semibold text-[#2E75B6] hover:text-[#1E3A5F]"
          >
            Programs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
