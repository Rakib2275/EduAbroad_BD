'use client';

import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  MapPin,
  Award,
  GraduationCap,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  BookOpen,
  FileText,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { universityService } from '@/services/university.service';
import { studentService } from '@/services/student.service';
import { useAuthStore } from '@/store/auth.store';
import { formatCurrencyUsd } from '@/lib/utils';

export default function UniversityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [degreeFilter, setDegreeFilter] = useState<string>('ALL');

  const { data: university, isLoading } = useQuery({
    queryKey: ['public-university', id],
    queryFn: () => universityService.getById(id),
  });

  const { data: savedList } = useQuery({
    queryKey: ['student-saved-universities'],
    queryFn: studentService.listSavedUniversities,
    enabled: user?.role === 'STUDENT',
  });

  const isSaved = Boolean(savedList?.some((s) => s.universityId === id));

  const toggleSaveMutation = useMutation({
    mutationFn: async () => {
      if (isSaved) {
        await studentService.removeSavedUniversity(id);
        return false;
      } else {
        await studentService.saveUniversity(id);
        return true;
      }
    },
    onSuccess: (nowSaved) => {
      queryClient.invalidateQueries({ queryKey: ['student-saved-universities'] });
      toast.success(
        nowSaved ? 'Saved to your shortlist!' : 'Removed from saved universities'
      );
    },
    onError: () => {
      toast.error('Failed to update saved university');
    },
  });

  const autoSyncedRef = useRef<string | null>(null);
  const syncMutation = useMutation({
    mutationFn: (force: boolean) => universityService.syncPrograms(id, force),
    onSuccess: (res) => {
      if (res.count > 0 || res.descriptionUpdated || res.synced) {
        queryClient.invalidateQueries({ queryKey: ['public-university', id] });
      }
      if (res.count > 0 && !res.cached) {
        toast.success(
          `Fetched ${res.count} program(s) from the official website!`
        );
      } else if (res.descriptionUpdated) {
        toast.success('Updated university description from the official website!');
      } else if (res.count === 0 && res.message) {
        toast.info(res.message);
      }
    },
    onError: () => {
      // Silent on auto-sync failure; user can still click Sync manually
    },
  });

  useEffect(() => {
    if (
      university &&
      university.website &&
      (university.programs?.length ?? 0) === 0 &&
      autoSyncedRef.current !== university.id
    ) {
      autoSyncedRef.current = university.id;
      syncMutation.mutate(false);
    }
  }, [university, syncMutation]);

  const toggleSave = () => {
    if (!user) {
      toast.error('Please login as a student to save universities.');
      router.push('/login');
      return;
    }
    if (user.role !== 'STUDENT') {
      toast.error('Only student accounts can save universities.');
      return;
    }
    toggleSaveMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSpinner label="Loading university details..." />
      </div>
    );
  }

  if (!university) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <p className="text-sm text-slate-500">University not found.</p>
        <Link href="/universities" className="mt-3 inline-block text-sm font-semibold text-[#2E75B6]">
          Back to Universities
        </Link>
      </div>
    );
  }

  const saved = isSaved;
  const allPrograms = university.programs ?? [];
  const programs =
    degreeFilter === 'ALL'
      ? allPrograms
      : allPrograms.filter((p) => p.degreeLevel === degreeFilter);
  const availableDegrees = Array.from(new Set(allPrograms.map((p) => p.degreeLevel)));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/universities"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Universities
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {university.logoUrl && (
          <div className="h-64 w-full overflow-hidden bg-slate-100">
            <img
              src={university.logoUrl}
              alt={university.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              {university.country?.name && (
                <span className="text-xs font-semibold uppercase tracking-wide text-[#2E75B6]">
                  {university.country.name}
                </span>
              )}
              <h1 className="mt-1 text-2xl font-bold text-[#1E3A5F] sm:text-3xl">
                {university.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                {university.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" /> {university.city}
                  </span>
                )}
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

          {university.description && (
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                About University
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {university.description}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1E3A5F]">
              Offered Programs &amp; Entry Requirements
            </h2>
            <p className="text-xs text-slate-500">
              {allPrograms.length > 0
                ? `${allPrograms.length} program(s) available with admission criteria`
                : 'Program catalog and admission requirements'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {university.website && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={syncMutation.isPending}
                onClick={() => syncMutation.mutate(true)}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncMutation.isPending ? 'animate-spin' : ''}`}
                />
                {syncMutation.isPending
                  ? 'Fetching from Website...'
                  : 'Sync from Official Site'}
              </Button>
            )}
            {availableDegrees.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {['ALL', ...availableDegrees].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setDegreeFilter(deg)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      degreeFilter === deg
                        ? 'bg-[#1E3A5F] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {deg === 'ALL' ? 'All Degrees' : deg}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {syncMutation.isPending && allPrograms.length === 0 ? (
          <LoadingSpinner label="Scanning official university website for programs & entry requirements..." />
        ) : programs.length === 0 ? (
          <Card className="border-dashed border-slate-300 bg-slate-50/60">
            <CardContent className="flex flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF3FA] text-[#1E3A5F]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                No programs listed yet
              </h3>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                Detailed degree programs and entry requirements for {university.name}{' '}
                have not been uploaded yet.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
                {university.tuitionMinUsd !== null &&
                  university.tuitionMinUsd !== undefined && (
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700">
                      Est. Tuition: {formatCurrencyUsd(university.tuitionMinUsd)}
                      {university.tuitionMaxUsd
                        ? ` – ${formatCurrencyUsd(university.tuitionMaxUsd)}`
                        : ''}{' '}
                      / yr
                    </span>
                  )}
                {university.acceptanceRate !== null &&
                  university.acceptanceRate !== undefined && (
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700">
                      Acceptance Rate: {university.acceptanceRate}%
                    </span>
                  )}
                {university.website && (
                  <a
                    href={university.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#1E3A5F] px-3 py-1 font-medium text-white hover:bg-[#2E75B6]"
                  >
                    Visit Official Site <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {programs.map((program) => {
              const req = program.admissionRequirement;
              return (
                <Card
                  key={program.id}
                  className="overflow-hidden border-slate-200 transition-shadow hover:shadow-md"
                >
                  <CardContent className="p-0">
                    {/* Program Header */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 bg-white p-5">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#EBF3FA] px-2.5 py-0.5 text-xs font-semibold text-[#1E3A5F]">
                            {program.degreeLevel}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                            <BookOpen className="h-3 w-3" />
                            {program.subjectArea}
                          </span>
                          {program.scholarshipInfo && (
                            <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                              {program.scholarshipInfo}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {program.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {program.durationMonths} months
                          </span>
                          {program.intakes.length > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              Intakes: {program.intakes.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-right border border-slate-100">
                        <span className="text-[11px] uppercase tracking-wide text-slate-400">
                          Tuition / year
                        </span>
                        <p className="text-lg font-bold text-[#1E3A5F]">
                          {program.tuitionFeeUsd > 0
                            ? formatCurrencyUsd(program.tuitionFeeUsd)
                            : university.tuitionMinUsd
                            ? formatCurrencyUsd(university.tuitionMinUsd)
                            : 'Check official site'}
                        </p>
                      </div>
                    </div>

                    {/* Entry Requirements Grid */}
                    {req && (
                      <div className="bg-slate-50/70 p-5 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Entry Requirements
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                            <span className="text-[11px] text-slate-400">Min CGPA</span>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900">
                              {req.minCgpa !== null && req.minCgpa !== undefined
                                ? `${req.minCgpa} / ${req.cgpaScale}`
                                : 'Not specified'}
                            </p>
                          </div>

                          <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                            <span className="text-[11px] text-slate-400">
                              English Proficiency
                            </span>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900">
                              {req.minIeltsOverall
                                ? `IELTS ${req.minIeltsOverall}+`
                                : req.minToefl
                                ? `TOEFL ${req.minToefl}+`
                                : req.minPte
                                ? `PTE ${req.minPte}+`
                                : req.minDuolingo
                                ? `Duolingo ${req.minDuolingo}+`
                                : 'Check university'}
                            </p>
                          </div>

                          <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                            <span className="text-[11px] text-slate-400">
                              MOI Accepted
                            </span>
                            <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-slate-900">
                              {req.moiAccepted ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                  Yes
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 text-slate-400" />
                                  No
                                </>
                              )}
                            </p>
                          </div>

                          <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                            <span className="text-[11px] text-slate-400">
                              Max Study Gap
                            </span>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900">
                              {req.maxStudyGapYears !== null &&
                              req.maxStudyGapYears !== undefined
                                ? `${req.maxStudyGapYears} years`
                                : 'Flexible'}
                            </p>
                          </div>
                        </div>

                        {req.requiredDocuments && req.requiredDocuments.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                              <FileText className="h-3.5 w-3.5" /> Documents:
                            </span>
                            {req.requiredDocuments.map((doc) => (
                              <span
                                key={doc}
                                className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-700"
                              >
                                {doc}
                              </span>
                            ))}
                          </div>
                        )}

                        {req.additionalNotes && (
                          <div className="flex items-start gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                            <span>{req.additionalNotes}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
