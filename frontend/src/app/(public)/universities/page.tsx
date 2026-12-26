'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Input, Select } from '@/components/ui/input';
import { UniversityCard } from '@/components/universities/UniversityCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Pagination } from '@/components/shared/Pagination';
import { countryService } from '@/services/country.service';
import { universityService } from '@/services/university.service';

const PAGE_LIMIT = 45;

export default function UniversitiesPage() {
  const [search, setSearch] = useState('');
  const [countryId, setCountryId] = useState('');
  const [maxTuition, setMaxTuition] = useState('');
  const [page, setPage] = useState(1);

  const { data: countries } = useQuery({
    queryKey: ['public-countries'],
    queryFn: countryService.list,
  });

  const { data: uniRes, isLoading } = useQuery({
    queryKey: ['public-universities', search, countryId, maxTuition, page],
    queryFn: () =>
      universityService.list({
        search: search || undefined,
        countryId: countryId || undefined,
        maxTuitionUsd: maxTuition ? Number(maxTuition) : undefined,
        page,
        limit: PAGE_LIMIT,
      }),
  });

  const universities = uniRes?.data ?? [];
  const meta = uniRes?.meta;

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#1E3A5F]">
          Universities &amp; Programs
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Filter universities by destination, city, and annual tuition budget.
        </p>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search university or city..."
            className="pl-9"
          />
        </div>
        <Select
          value={countryId}
          onChange={(e) => {
            setCountryId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Countries</option>
          {(countries ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          value={maxTuition}
          onChange={(e) => {
            setMaxTuition(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Any Tuition Budget</option>
          <option value="5000">Up to $5,000 / yr</option>
          <option value="20000">Up to $20,000 / yr</option>
          <option value="30000">Up to $30,000 / yr</option>
        </Select>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <LoadingSpinner label="Loading universities..." />
        ) : universities.length === 0 ? (
          <EmptyState
            title="No universities matched"
            description="Try adjusting your country or tuition filter."
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-3">
              {universities.map((u) => (
                <UniversityCard key={u.id} university={u} />
              ))}
            </div>
            <Pagination
              page={meta?.page ?? page}
              totalPages={meta?.totalPages ?? 1}
              total={meta?.total}
              limit={PAGE_LIMIT}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}
