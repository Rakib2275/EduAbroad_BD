'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Globe, Landmark, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { CountryFlag } from '@/components/shared/CountryFlag';
import { countryService } from '@/services/country.service';
import { visaService } from '@/services/visa.service';
import { formatCurrencyUsd } from '@/lib/utils';

export default function DestinationsPage() {
  const { data: countries, isLoading } = useQuery({
    queryKey: ['public-countries'],
    queryFn: countryService.list,
  });

  const { data: countryStats } = useQuery({
    queryKey: ['public-country-visa-stats'],
    queryFn: visaService.listCountryStats,
  });

  const sortedCountries = [...(countries ?? [])].sort((a, b) => {
    const aHasDetails = a.avgTuitionMinUsd !== null && a.avgTuitionMinUsd !== undefined ? 1 : 0;
    const bHasDetails = b.avgTuitionMinUsd !== null && b.avgTuitionMinUsd !== undefined ? 1 : 0;
    if (aHasDetails !== bHasDetails) return bHasDetails - aHasDetails;
    return (b._count?.universities ?? 0) - (a._count?.universities ?? 0);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#1E3A5F]">Study Destinations</h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore tuition ranges, post-study work opportunities, and official country-level
          visa approval rates for Bangladeshi applicants.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-8">
          <LoadingSpinner label="Loading study destinations..." />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedCountries.map((country) => {
            const officialStat = (countryStats ?? []).find(
              (s) => s.countryId === country.id
            );
          return (
            <Card
              key={country.id}
              className="flex flex-col justify-between transition-all hover:border-[#2E75B6]/50 hover:shadow-md"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag
                      name={country.name}
                      code={country.code}
                      flagUrl={country.flagUrl}
                      size="md"
                    />
                    <div>
                      <h2 className="font-semibold text-slate-900">{country.name}</h2>
                      <p className="text-xs text-slate-500">{country.region}</p>
                    </div>
                  </div>
                  {officialStat && (
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-[#1E3A5F]">
                        <Landmark className="h-3 w-3 text-[#2E75B6]" />
                        {officialStat.approvalRate}% Visa
                      </span>
                    </div>
                  )}
                </div>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {country.description}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                  <div>
                    <span className="text-slate-400">Tuition / yr</span>
                    <p className="font-semibold text-slate-800">
                      {formatCurrencyUsd(country.avgTuitionMinUsd)} –{' '}
                      {formatCurrencyUsd(country.avgTuitionMaxUsd)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Post-Study Work</span>
                    <p className="font-semibold text-slate-800">
                      {country.postStudyWorkYears
                        ? `${country.postStudyWorkYears} Years`
                        : 'Varies'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                  <span className="flex items-center gap-1 text-slate-500">
                    <Globe className="h-3.5 w-3.5" />
                    {country._count?.universities ?? 0} Universities
                  </span>
                  <Link
                    href={`/destinations/${country.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#2E75B6] hover:text-[#1E3A5F]"
                  >
                    View Country &amp; Visa Stats
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
          })}
        </div>
      )}
    </div>
  );
}
