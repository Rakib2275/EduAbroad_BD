'use client';

import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import { MOCK_AGENCIES, MOCK_COUNTRY_VISA_STATS } from '@/data/mockData';

export default function AgencyStatisticsPage() {
  const agency = MOCK_AGENCIES[0];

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

      <VisaStatsComparisonCard
        countryStats={MOCK_COUNTRY_VISA_STATS}
        agencyStats={agency.visaStatistics ?? []}
      />
    </div>
  );
}
