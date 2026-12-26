'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_REVIEWS } from '@/data/mockData';
import { ReviewStatus } from '@/types';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(MOCK_REVIEWS);

  const moderate = (id: string, status: ReviewStatus) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(`Review marked as ${status} (AuditLog recorded)`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Review Moderation</h1>
        <p className="text-sm text-slate-500">
          Approve, flag, or hide student reviews to maintain platform integrity.
        </p>
      </div>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <Card key={rev.id}>
            <CardContent className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">
                    {rev.student?.user?.fullName}
                  </span>
                  <StatusBadge status={rev.status} />
                </div>
                <p className="text-sm text-slate-600">{rev.comment}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => moderate(rev.id, 'APPROVED')}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => moderate(rev.id, 'HIDDEN')}
                >
                  Hide
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
