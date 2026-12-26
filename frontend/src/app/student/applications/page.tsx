'use client';

import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowRight, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { applicationService } from '@/services/application.service';
import { formatDate } from '@/lib/utils';

export default function StudentApplicationsPage() {
  const queryClient = useQueryClient();

  const { data: res, isLoading } = useQuery({
    queryKey: ['student-applications'],
    queryFn: () => applicationService.listMine(),
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => applicationService.withdraw(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-applications'] });
      toast.success('Application withdrawn');
    },
    onError: () => toast.error('Failed to withdraw application'),
  });

  const apps = res?.data ?? [];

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

      {isLoading ? (
        <LoadingSpinner label="Loading your applications..." />
      ) : apps.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="Browse verified agencies and submit your first study abroad application."
          actionLabel="Browse Agencies"
          actionHref="/agencies"
        />
      ) : (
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
                    Agency: {app.agency?.name ?? 'N/A'} • Intake: {app.intake} • Submitted:{' '}
                    {formatDate(app.submittedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {app.status === 'PENDING' && (
                    <button
                      type="button"
                      disabled={withdrawMutation.isPending}
                      onClick={() => withdrawMutation.mutate(app.id)}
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
      )}
    </div>
  );
}
