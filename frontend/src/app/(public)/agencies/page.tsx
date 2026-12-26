'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Input, Select } from '@/components/ui/input';
import { AgencyCard } from '@/components/agencies/AgencyCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { agencyService } from '@/services/agency.service';

export default function AgenciesPage() {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [minRating, setMinRating] = useState('');

  const { data: res, isLoading } = useQuery({
    queryKey: ['public-agencies', search, city, minRating],
    queryFn: () =>
      agencyService.listApproved({
        search: search || undefined,
        city: city || undefined,
        minRating: minRating ? Number(minRating) : undefined,
      }),
  });

  const agencies = res?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#1E3A5F]">
          Verified Bangladeshi Agencies
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Every agency listed here has been reviewed and approved by our Admin team.
          Compare ratings, service fees, and verified visa success rates.
        </p>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agency or country..."
            className="pl-9"
          />
        </div>
        <Select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">All Cities</option>
          <option value="Dhaka">Dhaka</option>
          <option value="Chattogram">Chattogram</option>
          <option value="Sylhet">Sylhet</option>
        </Select>
        <Select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
          <option value="">Any Rating</option>
          <option value="4.5">4.5★ &amp; above</option>
          <option value="4.0">4.0★ &amp; above</option>
        </Select>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <LoadingSpinner label="Loading verified agencies..." />
        ) : agencies.length === 0 ? (
          <EmptyState
            title="No approved agencies matched"
            description="Try clearing your city or rating filters."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {agencies.map((agency) => (
              <AgencyCard key={agency.id} agency={agency} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
