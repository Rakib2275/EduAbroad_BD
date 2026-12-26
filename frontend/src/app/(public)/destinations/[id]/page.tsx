'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Briefcase, Clock, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import { UniversityCard } from '@/components/universities/UniversityCard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Pagination } from '@/components/shared/Pagination';
import { CountryFlag } from '@/components/shared/CountryFlag';
import { countryService } from '@/services/country.service';
import { visaService } from '@/services/visa.service';
import { universityService } from '@/services/university.service';
import { formatCurrencyUsd } from '@/lib/utils';

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 18;

  const { data: country, isLoading } = useQuery({
    queryKey: ['public-country', id],
    queryFn: () => countryService.getById(id),
  });

  const { data: visaRes } = useQuery({
    queryKey: ['public-country-visa', id],
    queryFn: () => visaService.getCountryStats(id),
  });

  const { data: uniRes } = useQuery({
    queryKey: ['public-country-universities', id, page],
    queryFn: () =>
      universityService.list({ countryId: id, page, limit: PAGE_LIMIT }),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingSpinner label="Loading destination details..." />
      </div>
    );
  }

  if (!country) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center">
        <p className="text-sm text-slate-500">Destination not found.</p>
        <Link href="/destinations" className="mt-3 inline-block text-sm font-semibold text-[#2E75B6]">
          Back to Destinations
        </Link>
      </div>
    );
  }

  const stats = visaRes?.statistics ?? [];
  const universities = uniRes?.data ?? [];
  const uniMeta = uniRes?.meta;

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
          <CountryFlag
            name={country.name}
            code={country.code}
            flagUrl={country.flagUrl}
            size="lg"
          />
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
                  {country.postStudyWorkYears
                    ? `${country.postStudyWorkYears} Years`
                    : 'Varies'}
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
                  {country.partTimeWorkHoursWeek
                    ? `${country.partTimeWorkHoursWeek} hrs / week`
                    : 'Varies'}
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
            Universities in {country.name} ({uniMeta?.total ?? universities.length})
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {universities.map((u) => (
              <UniversityCard key={u.id} university={u} />
            ))}
          </div>
          <Pagination
            page={uniMeta?.page ?? page}
            totalPages={uniMeta?.totalPages ?? 1}
            total={uniMeta?.total}
            limit={PAGE_LIMIT}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}
    </div>
  );
}
