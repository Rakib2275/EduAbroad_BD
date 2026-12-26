'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Briefcase, Clock, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import { UniversityCard } from '@/components/universities/UniversityCard';
import {
  MOCK_COUNTRIES,
  MOCK_COUNTRY_VISA_STATS,
  MOCK_UNIVERSITIES,
} from '@/data/mockData';
import { formatCurrencyUsd } from '@/lib/utils';

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const country = MOCK_COUNTRIES.find((c) => c.id === id) ?? MOCK_COUNTRIES[0];
  const stats = MOCK_COUNTRY_VISA_STATS.filter((s) => s.countryId === country.id);
  const universities = MOCK_UNIVERSITIES.filter((u) => u.countryId === country.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/destinations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Destinations
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E3A5F] text-base font-bold text-white">
            {country.code}
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#1E3A5F] sm:text-3xl">
              Study in {country.name}
            </h1>
            <p className="text-sm text-slate-500">
              {country.region} • Currency: {country.currency}
            </p>
          </div>
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">
          {country.description}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Card className="bg-slate-50/70">
            <CardContent className="p-4 flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-[#2E75B6]" />
              <div>
                <p className="text-xs text-slate-500">Avg. Annual Tuition</p>
                <p className="text-sm font-semibold text-slate-900">
                  {formatCurrencyUsd(country.avgTuitionMinUsd)} –{' '}
                  {formatCurrencyUsd(country.avgTuitionMaxUsd)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-50/70">
            <CardContent className="p-4 flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-xs text-slate-500">Post-Study Work</p>
                <p className="text-sm font-semibold text-slate-900">
                  {country.postStudyWorkYears ?? 0} Years
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-50/70">
            <CardContent className="p-4 flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-xs text-slate-500">Part-Time Work</p>
                <p className="text-sm font-semibold text-slate-900">
                  {country.partTimeWorkHoursWeek ?? 20} hrs / week
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
          Official Visa Approval Statistics
        </h2>
        <VisaStatsComparisonCard countryStats={stats} agencyStats={[]} />
      </div>

      {universities.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
            Universities in {country.name}
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {universities.map((u) => (
              <UniversityCard key={u.id} university={u} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
