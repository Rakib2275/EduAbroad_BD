'use client';

import Link from 'next/link';
import { AlertTriangle, Star, FileText, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_APPLICATIONS } from '@/data/mockData';
import { useAuthStore } from '@/store/auth.store';

export default function AgencyDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const agencyStatus = user?.agency?.status ?? 'APPROVED';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          {user?.agency?.name ?? 'Global Scholar Consultancy BD'}
        </h1>
        <p className="text-sm text-slate-500">
          Manage incoming student applications, consultancy services, and client reviews.
        </p>
      </div>

      {(agencyStatus === 'PENDING' || agencyStatus === 'REJECTED') && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Your agency status is currently {agencyStatus}
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              Admin verification of your Trade License &amp; registration documents is
              required before your agency appears in public listings or receives
              applications.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Total Applications</p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A5F]">28</p>
            <p className="mt-1 text-xs text-slate-400">Across 4 destinations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Pending Review</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">6</p>
            <p className="mt-1 text-xs text-slate-400">Awaiting counselor action</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Accepted / Completed</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">19</p>
            <p className="mt-1 text-xs text-slate-400">Verified outcomes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Average Rating</p>
            <p className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-[#1E3A5F]">
              4.8 <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            </p>
            <p className="mt-1 text-xs text-slate-400">46 verified reviews</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-[#2E75B6]" />
            Recent Incoming Applications
          </CardTitle>
          <Link
            href="/agency/applications"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E75B6] hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {MOCK_APPLICATIONS.map((app) => (
            <Link
              key={app.id}
              href={`/agency/applications/${app.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-4 hover:border-[#2E75B6]/40"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[#2E75B6]">
                  {app.referenceCode}
                </span>
                <p className="font-semibold text-slate-900">
                  Tanvir Ahmed — {app.university?.name}
                </p>
                <p className="text-xs text-slate-500">
                  {app.program?.name} • Intake: {app.intake}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
