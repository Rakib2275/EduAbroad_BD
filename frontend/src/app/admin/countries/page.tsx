'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { adminService } from '@/services/admin.service';
import { countryService } from '@/services/country.service';

export default function AdminCountriesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const { data: countries, isLoading } = useQuery({
    queryKey: ['admin-countries'],
    queryFn: countryService.list,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      countryService.create({
        name,
        code: code.toUpperCase(),
        currency: currency.toUpperCase(),
        prPathwayAvailable: true,
        isActive: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-countries'] });
      queryClient.invalidateQueries({ queryKey: ['public-countries'] });
      setName('');
      setCode('');
      toast.success('Country added!');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to add country';
      toast.error(msg);
    },
  });

  const csvMutation = useMutation({
    mutationFn: (file: File) => adminService.importCountriesCsv(file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['admin-countries'] });
      queryClient.invalidateQueries({ queryKey: ['public-countries'] });
      setCsvFile(null);
      toast.success(
        `Destinations CSV Imported: ${result.createdCount} created, ${result.updatedCount} updated`
      );
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to import countries CSV';
      toast.error(msg);
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Manage Countries</h1>
        <p className="text-sm text-slate-500">
          Add, edit, or bulk-import study destination countries &amp; tuition ranges.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="h-4 w-4 text-[#2E75B6]" />
            Import Study Destinations from CSV
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!csvFile) {
                toast.error('Please select a .csv file first');
                return;
              }
              csvMutation.mutate(csvFile);
            }}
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
              disabled={!csvFile || csvMutation.isPending}
            >
              <Upload className="h-4 w-4" />
              {csvMutation.isPending ? 'Importing CSV...' : 'Upload & Import CSV'}
            </Button>
          </form>
          <p className="mt-2 text-xs text-slate-500">
            Columns: <code>name</code> (or <code>country</code>), <code>code</code>,{' '}
            <code>avgTuitionMinUsd</code>, <code>avgTuitionMaxUsd</code>,{' '}
            <code>postStudyWorkYears</code>, <code>partTimeWorkHoursWeek</code>,{' '}
            <code>avgLivingCostMonthUsd</code>, <code>region</code>, <code>currency</code>,{' '}
            <code>prPathwayAvailable</code>, <code>description</code>.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Destination Country</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-4">
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Country name (e.g., Ireland)"
            />
            <Input
              required
              maxLength={5}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ISO Code (e.g., IE)"
            />
            <Input
              required
              maxLength={10}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="Currency (e.g., EUR)"
            />
            <Button type="submit" disabled={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              {createMutation.isPending ? 'Adding...' : 'Add Country'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <LoadingSpinner label="Loading countries..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(countries ?? []).map((c) => (
            <Card key={c.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">{c.name}</h3>
                  <p className="text-xs text-slate-500">
                    Code: {c.code} • Currency: {c.currency}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  {c.isActive ? 'Active' : 'Inactive'}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
