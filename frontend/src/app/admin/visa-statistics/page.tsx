'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { countryService } from '@/services/country.service';
import { visaService } from '@/services/visa.service';

export default function AdminVisaStatisticsPage() {
  const queryClient = useQueryClient();
  const [countryId, setCountryId] = useState('');
  const [totalApplications, setTotalApplications] = useState('');
  const [approvedCount, setApprovedCount] = useState('');
  const [sourceName, setSourceName] = useState('Official Immigration Statistics');

  const { data: countries } = useQuery({
    queryKey: ['admin-countries'],
    queryFn: countryService.list,
  });

  const { data: countryStats, isLoading } = useQuery({
    queryKey: ['public-country-visa-stats'],
    queryFn: visaService.listCountryStats,
  });

  const selectedCountryId = countryId || countries?.[0]?.id || '';

  const saveMutation = useMutation({
    mutationFn: () => {
      const total = Number(totalApplications);
      const approved = Number(approvedCount);
      return visaService.upsertCountryStat({
        countryId: selectedCountryId,
        reportingPeriod: '2025-2026',
        year: 2026,
        totalApplications: total,
        approvedCount: approved,
        refusedCount: Math.max(0, total - approved),
        sourceName,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['public-country-visa-stats'] });
      setTotalApplications('');
      setApprovedCount('');
      toast.success('Official visa statistics saved & logged to AuditLog!');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to save visa statistics';
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountryId) {
      toast.error('Please select a country');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Visa Statistics Management
        </h1>
        <p className="text-sm text-slate-500">
          Maintain official government country approval rates separately from
          verified agency success rates.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading visa statistics..." />
      ) : (
        <VisaStatsComparisonCard
          countryStats={countryStats ?? []}
          agencyStats={[]}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Add / Verify Official Country Visa Stat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-5">
            <div>
              <Label>Country</Label>
              <Select
                value={selectedCountryId}
                onChange={(e) => setCountryId(e.target.value)}
              >
                {(countries ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Total Applications</Label>
              <Input
                type="number"
                required
                min={1}
                value={totalApplications}
                onChange={(e) => setTotalApplications(e.target.value)}
                placeholder="12000"
              />
            </div>
            <div>
              <Label>Approved Count</Label>
              <Input
                type="number"
                required
                min={0}
                value={approvedCount}
                onChange={(e) => setApprovedCount(e.target.value)}
                placeholder="10440"
              />
            </div>
            <div>
              <Label>Source Name</Label>
              <Input
                required
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="Official Immigration Data"
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                className="w-full"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Saving...' : 'Save & Verify'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
