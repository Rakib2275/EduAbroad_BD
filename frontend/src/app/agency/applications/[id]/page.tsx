'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { applicationService } from '@/services/application.service';
import { ApplicationStatus } from '@/types';

export default function AgencyApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: app, isLoading } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationService.getById(id),
  });

  const [status, setStatus] = useState<ApplicationStatus>('UNDER_REVIEW');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (app?.status) {
      setStatus(app.status === 'PENDING' ? 'UNDER_REVIEW' : app.status);
    }
  }, [app?.status]);

  const updateMutation = useMutation({
    mutationFn: () => {
      const nextStatus: ApplicationStatus =
        status === 'PENDING' ? 'UNDER_REVIEW' : status;
      return applicationService.updateStatus(id, {
        status: nextStatus,
        remarks: remarks || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['agency-applications'] });
      queryClient.invalidateQueries({ queryKey: ['agency-dashboard'] });
      setRemarks('');
      toast.success(`Application status updated to ${status}`);
    },
    onError: (err: unknown) => {
      const data = (
        err as {
          response?: {
            data?: { message?: string; errors?: Array<{ message?: string }> };
          };
        }
      )?.response?.data;
      const detail = data?.errors?.[0]?.message;
      toast.error(detail ? `${data?.message}: ${detail}` : data?.message || 'Failed to update status');
    },
  });

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading application..." />;
  }

  if (!app) {
    return (
      <div className="space-y-4">
        <Link
          href="/agency/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Applications
        </Link>
        <p className="text-sm text-slate-500">Application not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/agency/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Applications
      </Link>

      <Card>
        <CardContent className="p-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold text-[#2E75B6]">
              {app.referenceCode}
            </span>
            <h1 className="mt-1 text-xl font-bold text-[#1E3A5F]">
              {app.student?.user?.fullName ?? 'Student'} —{' '}
              {app.university?.name ?? app.country?.name}
            </h1>
            <p className="text-sm text-slate-500">
              {app.program?.name ? `${app.program.name} • ` : ''}Intake: {app.intake}
            </p>
            {app.documentShareConsent && (
              <p className="mt-2 text-xs text-emerald-700 font-medium">
                ✓ Document sharing consent granted by student
              </p>
            )}
          </div>
          <StatusBadge status={app.status} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Update Application Status</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <Label>New Status</Label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
              >
                <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="ACCEPTED">ACCEPTED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="COMPLETED">COMPLETED</option>
              </Select>
            </div>
            <div>
              <Label>Remarks / Counselor Update (visible in student timeline)</Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g., Offer letter received from university..."
              />
            </div>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update Status'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
