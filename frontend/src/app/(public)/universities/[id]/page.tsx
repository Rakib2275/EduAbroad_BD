'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bookmark, ExternalLink, MapPin, Award } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MOCK_UNIVERSITIES } from '@/data/mockData';
import { formatCurrencyUsd } from '@/lib/utils';

export default function UniversityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const university =
    MOCK_UNIVERSITIES.find((u) => u.id === id) ?? MOCK_UNIVERSITIES[0];
  const [saved, setSaved] = useState(false);

  const toggleSave = () => {
    setSaved((v) => !v);
    toast.success(saved ? 'Removed from saved universities' : 'Saved to your shortlist!');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/universities"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Universities
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-[#2E75B6]">
              {university.country?.name}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-[#1E3A5F] sm:text-3xl">
              {university.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {university.city}
              </span>
              {university.qsRanking && (
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Award className="h-4 w-4 text-amber-500" /> QS #{university.qsRanking}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant={saved ? 'secondary' : 'outline'} size="sm" onClick={toggleSave}>
              <Bookmark className="h-4 w-4" />
              {saved ? 'Saved' : 'Save University'}
            </Button>
            {university.website && (
              <a href={university.website} target="_blank" rel="noreferrer">
                <Button size="sm" variant="ghost">
                  Website <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </a>
            )}
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          {university.description}
        </p>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
          Offered Programs &amp; Entry Requirements
        </h2>
        <div className="space-y-4">
          {(university.programs ?? []).map((program) => (
            <Card key={program.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded bg-sky-50 px-2 py-0.5 text-xs font-semibold text-[#1E3A5F]">
                      {program.degreeLevel}
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                      {program.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {program.subjectArea} • {program.durationMonths} months • Intakes:{' '}
                      {program.intakes.join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400">Tuition / year</span>
                    <p className="text-base font-bold text-[#1E3A5F]">
                      {formatCurrencyUsd(program.tuitionFeeUsd)}
                    </p>
                  </div>
                </div>

                {program.admissionRequirement && (
                  <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3.5 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-slate-400">Min CGPA</span>
                      <p className="font-semibold text-slate-800">
                        {program.admissionRequirement.minCgpa ?? 'N/A'} /{' '}
                        {program.admissionRequirement.cgpaScale}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Min IELTS</span>
                      <p className="font-semibold text-slate-800">
                        {program.admissionRequirement.minIeltsOverall ?? 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">MOI Accepted</span>
                      <p className="font-semibold text-slate-800">
                        {program.admissionRequirement.moiAccepted ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Max Study Gap</span>
                      <p className="font-semibold text-slate-800">
                        {program.admissionRequirement.maxStudyGapYears ?? 'N/A'} yrs
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
