'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowRight, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_APPLICATIONS } from '@/data/mockData';
import { formatDate } from '@/lib/utils';

export default function StudentApplicationsPage() {
  const [apps, setApps] = useState(MOCK_APPLICATIONS);

  const handleWithdraw = (id: string) => {
    setApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'WITHDRAWN' } : a))
    );
    toast.success('Application withdrawn');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A5F]">My Applications</h1>
          <p className="text-sm text-slate-500">
            Track live status updates from your chosen consultancy agencies.
          </p>
        </div>
        <Link
          href="/agencies"
          className="text-sm font-semibold text-[#2E75B6] hover:underline"
        >
          + Apply via Verified Agency
        </Link>
      </div>

      <div className="space-y-4">
        {apps.map((app) => (
          <Card key={app.id}>
            <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#2E75B6]">
                    {app.referenceCode}
                  </span>
                  <StatusBadge status={app.status} />
                </div>
                <h3 className="font-semibold text-slate-900">
                  {app.university?.name ?? app.country?.name} —{' '}
                  {app.program?.name ?? 'General Study Application'}
                </h3>
                <p className="text-xs text-slate-500">
                  Agency: {app.agency?.name} • Intake: {app.intake} • Submitted:{' '}
                  {formatDate(app.submittedAt)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {app.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => handleWithdraw(app.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Withdraw
                  </button>
                )}
                <Link
                  href={`/student/applications/${app.id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A5F] hover:text-[#2E75B6]"
                >
                  Timeline <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
