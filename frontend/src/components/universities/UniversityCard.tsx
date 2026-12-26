import Link from 'next/link';
import { Award, MapPin, ArrowRight, GraduationCap } from 'lucide-react';
import { University } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrencyUsd } from '@/lib/utils';

export function UniversityCard({ university }: { university: University }) {
  const hasTuition =
    university.tuitionMinUsd !== null && university.tuitionMinUsd !== undefined;

  return (
    <Card className="group flex flex-col overflow-hidden transition-all hover:border-[#2E75B6]/50 hover:shadow-md">
      {/* Large University Picture */}
      <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[#1E3A5F] to-[#2E75B6]">
        {university.logoUrl ? (
          <img
            src={university.logoUrl}
            alt={university.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/90">
            <GraduationCap className="h-12 w-12 opacity-80" />
            <span className="text-xs font-medium tracking-wide uppercase opacity-75">
              {university.country?.code || 'University'}
            </span>
          </div>
        )}

        {university.qsRanking && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm">
            <Award className="h-3.5 w-3.5 text-amber-500" />
            QS #{university.qsRanking}
          </span>
        )}
      </div>

      {/* University Name, Key Details & View Button */}
      <CardContent className="flex flex-1 flex-col justify-between p-5">
        <div>
          {university.country?.name && (
            <span className="text-xs font-medium text-[#2E75B6]">
              {university.country.name}
            </span>
          )}
          <h3 className="mt-0.5 line-clamp-2 text-base font-semibold text-slate-900 group-hover:text-[#1E3A5F]">
            {university.name}
          </h3>

          {university.city && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{university.city}</span>
            </p>
          )}

          {hasTuition && (
            <p className="mt-2 text-xs text-slate-600">
              Tuition:{' '}
              <span className="font-semibold text-slate-800">
                {formatCurrencyUsd(university.tuitionMinUsd)}
                {university.tuitionMaxUsd
                  ? ` – ${formatCurrencyUsd(university.tuitionMaxUsd)}`
                  : ''}
              </span>
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <Link href={`/universities/${university.id}`} className="block">
            <Button size="sm" variant="outline" className="w-full justify-between">
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
