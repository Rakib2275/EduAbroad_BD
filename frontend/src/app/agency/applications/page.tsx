'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { applicationService } from '@/services/application.service';
import { formatDate } from '@/lib/utils';

export default function AgencyApplicationsPage() {
  const { data: res, isLoading } = useQuery({
    queryKey: ['agency-applications'],
    queryFn: () => applicationService.listAgencyApps(),
  });

  const applications = res?.data ?? [];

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

      {isLoading ? (
        <LoadingSpinner label="Loading incoming applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No incoming applications yet"
          description="Student applications submitted to your agency will appear here."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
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
                    {app.student?.user?.fullName ?? 'Student'} •{' '}
                    {app.university?.name ?? app.country?.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {app.program?.name ? `${app.program.name} • ` : ''}Intake:{' '}
                    {app.intake} • Submitted: {formatDate(app.submittedAt)}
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
      )}
    </div>
  );
}
