'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Pagination } from '@/components/shared/Pagination';
import { UniversityCard } from '@/components/universities/UniversityCard';
import { adminService } from '@/services/admin.service';
import { countryService } from '@/services/country.service';
import { universityService } from '@/services/university.service';

export default function AdminUniversitiesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [countryId, setCountryId] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [programCsvFile, setProgramCsvFile] = useState<File | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 45;

  const { data: countries } = useQuery({
    queryKey: ['admin-countries'],
    queryFn: countryService.list,
  });

  const { data: uniRes, isLoading } = useQuery({
    queryKey: ['admin-universities', page],
    queryFn: () => universityService.list({ page, limit: PAGE_LIMIT }),
  });

  const selectedCountryId = countryId || countries?.[0]?.id || '';

  const createMutation = useMutation({
    mutationFn: () =>
      universityService.create({
        countryId: selectedCountryId,
        name,
        city,
        isPublic: true,
        scholarshipAvailable: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-universities'] });
      queryClient.invalidateQueries({ queryKey: ['public-universities'] });
      setName('');
      setCity('');
      toast.success('University added!');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to add university';
      toast.error(msg);
    },
  });

  const csvUploadMutation = useMutation({
    mutationFn: (file: File) => adminService.importUniversitiesCsv(file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['admin-universities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-countries'] });
      queryClient.invalidateQueries({ queryKey: ['public-universities'] });
      queryClient.invalidateQueries({ queryKey: ['public-countries'] });
      setCsvFile(null);
      toast.success(
        `CSV Imported: ${result.createdCount} created, ${result.updatedCount} updated (${result.skippedCount} skipped)`
      );
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to import CSV file';
      toast.error(msg);
    },
  });

  const programCsvMutation = useMutation({
    mutationFn: (file: File) => adminService.importProgramsCsv(file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['admin-universities'] });
      queryClient.invalidateQueries({ queryKey: ['public-universities'] });
      setProgramCsvFile(null);
      toast.success(
        `Programs Imported: ${result.createdCount} created (${result.skippedCount} skipped)`
      );
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to import programs CSV';
      toast.error(msg);
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountryId) {
      toast.error('Please select a country');
      return;
    }
    createMutation.mutate();
  };

  const handleCsvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) {
      toast.error('Please select a .csv file first');
      return;
    }
    csvUploadMutation.mutate(csvFile);
  };

  const universities = uniRes?.data ?? [];
  const meta = uniRes?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Manage Universities &amp; Programs
        </h1>
        <p className="text-sm text-slate-500">
          Create universities manually or bulk import any university dataset via CSV.
        </p>
      </div>

      {/* CSV Bulk Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="h-4 w-4 text-[#2E75B6]" />
            Import Universities from CSV
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleCsvSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
              className="sm:max-w-md cursor-pointer"
            />
            <Button
              type="submit"
              disabled={!csvFile || csvUploadMutation.isPending}
            >
              <Upload className="h-4 w-4" />
              {csvUploadMutation.isPending ? 'Importing CSV...' : 'Upload & Import CSV'}
            </Button>
          </form>
          <p className="mt-2 text-xs text-slate-500">
            Supports any dataset columns (e.g., <code>name</code>, <code>city</code>,{' '}
            <code>country</code>, <code>qsRanking</code>, <code>tuitionMinUsd</code>,{' '}
            <code>logoUrl</code> / <code>image</code>, <code>website</code>,{' '}
            <code>description</code>). Missing columns will remain empty.
          </p>
        </CardContent>
      </Card>

      {/* Programs & Entry Requirements CSV Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Import Programs &amp; Entry Requirements from CSV
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!programCsvFile) {
                toast.error('Please select a .csv file first');
                return;
              }
              programCsvMutation.mutate(programCsvFile);
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setProgramCsvFile(e.target.files?.[0] ?? null)}
              className="sm:max-w-md cursor-pointer"
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={!programCsvFile || programCsvMutation.isPending}
            >
              <Upload className="h-4 w-4" />
              {programCsvMutation.isPending ? 'Importing Programs...' : 'Upload Programs CSV'}
            </Button>
          </form>
          <p className="mt-2 text-xs text-slate-500">
            Columns: <code>university</code>, <code>program</code>, <code>degreeLevel</code>,{' '}
            <code>subjectArea</code>, <code>tuitionFeeUsd</code>, <code>minCgpa</code>,{' '}
            <code>minIeltsOverall</code>, <code>moiAccepted</code>, <code>maxStudyGapYears</code>.
          </p>
        </CardContent>
      </Card>

      {/* Manual Add University */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add University</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-4">
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="University name"
            />
            <Input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
            />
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
            <Button type="submit" disabled={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              {createMutation.isPending ? 'Adding...' : 'Add University'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <LoadingSpinner label="Loading universities..." />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {universities.map((u) => (
              <UniversityCard key={u.id} university={u} />
            ))}
          </div>
          <Pagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            total={meta?.total}
            limit={PAGE_LIMIT}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
}
