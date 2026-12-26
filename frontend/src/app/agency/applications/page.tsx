'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_APPLICATIONS } from '@/data/mockData';
import { formatDate } from '@/lib/utils';

export default function AgencyApplicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Incoming Student Applications
        </h1>
        <p className="text-sm text-slate-500">
          Review student academic documents and update application stages.
        </p>
      </div>

      <div className="space-y-4">
        {MOCK_APPLICATIONS.map((app) => (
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
                  Tanvir Ahmed • {app.university?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {app.program?.name} • Intake: {app.intake} • Submitted:{' '}
                  {formatDate(app.submittedAt)}
                </p>
              </div>
              <Link
                href={`/agency/applications/${app.id}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A5F] hover:text-[#2E75B6]"
              >
                Review &amp; Update <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
