'use client';

import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_APPLICATIONS } from '@/data/mockData';
import { formatDate } from '@/lib/utils';

export default function StudentApplicationDetailPage() {
  const app = MOCK_APPLICATIONS[0];

  return (
    <div className="space-y-6">
      <Link
        href="/student/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Applications
      </Link>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold text-[#2E75B6]">
                {app.referenceCode}
              </span>
              <h1 className="mt-1 text-xl font-bold text-[#1E3A5F]">
                {app.university?.name} — {app.program?.name}
              </h1>
              <p className="text-sm text-slate-500">
                Consultancy: {app.agency?.name} • Intake: {app.intake}
              </p>
            </div>
            <StatusBadge status={app.status} />
          </div>
          {app.agencyNotes && (
            <div className="mt-4 rounded-lg bg-sky-50/70 p-3 text-xs text-slate-700 border border-sky-100">
              <strong className="text-[#1E3A5F]">Counselor Note:</strong>{' '}
              {app.agencyNotes}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Application Status History</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="relative border-l border-slate-200 ml-3 space-y-6">
            {(app.statusHistory ?? []).map((item) => (
              <li key={item.id} className="ml-6">
                <span className="absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#EBF3FA] text-[#2E75B6]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.toStatus} />
                  <span className="text-xs text-slate-400">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{item.remarks}</p>
                <p className="text-xs text-slate-400">
                  Updated by: {item.changedByRole}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
