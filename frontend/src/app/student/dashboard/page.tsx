'use client';

import Link from 'next/link';
import {
  Sparkles,
  FileText,
  Bookmark,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import {
  MOCK_AI_RECOMMENDATION,
  MOCK_APPLICATIONS,
} from '@/data/mockData';
import { useAuthStore } from '@/store/auth.store';

export default function StudentDashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A5F]">
            Welcome back, {user?.fullName ?? 'Tanvir Ahmed'}
          </h1>
          <p className="text-sm text-slate-500">
            Track your academic readiness, AI matches, and submitted applications.
          </p>
        </div>
        <Link href="/student/ai-eligibility">
          <Button>
            <Sparkles className="h-4 w-4" />
            Run AI Eligibility Check
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Profile Completion</p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A5F]">85%</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100">
              <div className="h-1.5 w-[85%] rounded-full bg-[#2E75B6]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Active Applications</p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A5F]">
              {MOCK_APPLICATIONS.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">1 currently under review</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Top AI Match</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">91%</p>
            <p className="mt-1 text-xs text-slate-400">UK &amp; Germany Eligible</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Saved Universities</p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A5F]">3</p>
            <Link
              href="/student/saved-universities"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#2E75B6]"
            >
              View shortlist <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Latest AI Recommendations + Recent Applications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-[#2E75B6]" />
              Latest AI Country Matches
            </CardTitle>
            <Link
              href="/student/recommendations"
              className="text-xs font-semibold text-[#2E75B6] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_AI_RECOMMENDATION.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.countryName} — {item.universityName}
                  </p>
                  <p className="text-xs text-slate-500">{item.programName}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#1E3A5F]">
                    {item.eligibilityScore}%
                  </p>
                  <StatusBadge status={item.matchCategory} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4 text-[#2E75B6]" />
              Recent Applications
            </CardTitle>
            <Link
              href="/student/applications"
              className="text-xs font-semibold text-[#2E75B6] hover:underline"
            >
              Track all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_APPLICATIONS.map((app) => (
              <Link
                key={app.id}
                href={`/student/applications/${app.id}`}
                className="block rounded-lg border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-[#2E75B6]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[#2E75B6]">
                    {app.referenceCode}
                  </span>
                  <StatusBadge status={app.status} />
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {app.university?.name} — {app.program?.name}
                </p>
                <p className="text-xs text-slate-500">
                  Agency: {app.agency?.name} • Intake: {app.intake}
                </p>
              </Link>
            ))}

            <div className="flex items-center gap-2 rounded-lg bg-emerald-50/70 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Tip: Complete your HSC &amp; BSc records to unlock higher-accuracy AI
                predictions.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
