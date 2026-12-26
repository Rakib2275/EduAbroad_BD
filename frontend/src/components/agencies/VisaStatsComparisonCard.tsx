import { ShieldCheck, Landmark, FileCheck2 } from 'lucide-react';
import { VisaStatistics } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function VisaStatsComparisonCard({
  countryStats = [],
  agencyStats = [],
}: {
  countryStats?: VisaStatistics[];
  agencyStats?: VisaStatistics[];
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* Official Country-Level Visa Approval Rate */}
      <Card className="border-sky-200/80 bg-sky-50/30">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-[#1E3A5F]">
              <Landmark className="h-4 w-4 text-[#2E75B6]" />
              Country-Level Official Visa Rates
            </CardTitle>
            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-[#1E3A5F]">
              Official Source
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {countryStats.length === 0 ? (
            <p className="text-xs text-slate-500">
              No official country visa statistics recorded yet.
            </p>
          ) : (
            countryStats.map((stat) => (
              <div
                key={stat.id}
                className="rounded-lg border border-sky-100 bg-white p-3.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {stat.country?.name ?? 'Destination'} ({stat.year})
                    </p>
                    <p className="text-xs text-slate-500">{stat.sourceName}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-[#1E3A5F]">
                      {stat.approvalRate.toFixed(1)}%
                    </span>
                    <p className="text-[11px] text-slate-400">
                      {stat.reportingPeriod}
                    </p>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
                  <div>Total: {stat.totalApplications.toLocaleString()}</div>
                  <div className="text-emerald-700">
                    Approved: {stat.approvedCount.toLocaleString()}
                  </div>
                  <div className="text-rose-600">
                    Refused: {stat.refusedCount.toLocaleString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Agency-Level Verified Visa Success Rate */}
      <Card className="border-emerald-200/80 bg-emerald-50/20">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Agency-Level Verified Success Rates
            </CardTitle>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
              Admin Verified
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {agencyStats.length === 0 ? (
            <p className="text-xs text-slate-500">
              No verified agency-level visa statistics available yet.
            </p>
          ) : (
            agencyStats.map((stat) => (
              <div
                key={stat.id}
                className="rounded-lg border border-emerald-100 bg-white p-3.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {stat.country?.name ?? 'Country'} — {stat.reportingPeriod}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <StatusBadge status={stat.verificationStatus} />
                      {stat.evidenceFileUrl && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                          <FileCheck2 className="h-3 w-3" /> Evidence attached
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-emerald-700">
                      {stat.approvalRate.toFixed(1)}%
                    </span>
                    <p className="text-[11px] text-slate-400">
                      {stat.approvedCount} ÷ {stat.totalApplications}
                    </p>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
                  <div>Submitted: {stat.totalApplications}</div>
                  <div className="text-rose-600">Refused: {stat.refusedCount}</div>
                  <div>Pending: {stat.pendingCount}</div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
