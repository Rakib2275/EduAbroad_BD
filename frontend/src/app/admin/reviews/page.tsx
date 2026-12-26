'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { adminService } from '@/services/admin.service';
import { ReviewStatus } from '@/types';

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();

  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => adminService.listReviews(),
  });

  const moderateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReviewStatus }) =>
      adminService.moderateReview(id, status),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success(`Review marked as ${vars.status} (AuditLog recorded)`);
    },
    onError: () => toast.error('Failed to moderate review'),
  });

  const reviews = res?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Review Moderation</h1>
        <p className="text-sm text-slate-500">
          Approve, flag, or hide student reviews to maintain platform integrity.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews found" description="Student reviews will appear here." />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <Card key={rev.id}>
              <CardContent className="p-5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {rev.student?.user?.fullName ?? 'Student'}
                    </span>
                    <StatusBadge status={rev.status} />
                  </div>
                  <p className="text-sm text-slate-600">{rev.comment}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={moderateMutation.isPending}
                    onClick={() =>
                      moderateMutation.mutate({ id: rev.id, status: 'APPROVED' })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={moderateMutation.isPending}
                    onClick={() =>
                      moderateMutation.mutate({ id: rev.id, status: 'HIDDEN' })
                    }
                  >
                    Hide
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
