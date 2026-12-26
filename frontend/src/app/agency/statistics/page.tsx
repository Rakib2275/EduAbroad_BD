'use client';

import { useQuery } from '@tanstack/react-query';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { agencyService } from '@/services/agency.service';
import { visaService } from '@/services/visa.service';

export default function AgencyStatisticsPage() {
  const { data: countryStats, isLoading: loadingCountry } = useQuery({
    queryKey: ['public-country-visa-stats'],
    queryFn: visaService.listCountryStats,
  });

  const { data: agencyStats, isLoading: loadingAgency } = useQuery({
    queryKey: ['agency-own-statistics'],
    queryFn: agencyService.getOwnStatistics,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Verified Visa Success Statistics
        </h1>
        <p className="text-sm text-slate-500">
          Your agency-level visa outcomes are verified by platform administrators and
          displayed alongside official country rates.
        </p>
      </div>

      {loadingCountry || loadingAgency ? (
        <LoadingSpinner label="Loading visa statistics..." />
      ) : (
        <VisaStatsComparisonCard
          countryStats={countryStats ?? []}
          agencyStats={agencyStats ?? []}
        />
      )}
    </div>
  );
}
