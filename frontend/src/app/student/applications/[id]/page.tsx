'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2, AlertCircle, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { applicationService } from '@/services/application.service';
import { reviewService } from '@/services/review.service';
import { formatDate } from '@/lib/utils';

export default function StudentApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [paymentStatus, setPaymentStatus] = useState<'success' | 'failed' | null>(
    null
  );
  const [trxId, setTrxId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const p = sp.get('payment');
    if (p === 'success' || p === 'failed') {
      setPaymentStatus(p);
      setTrxId(sp.get('trxID'));
    }
  }, []);

  const { data: app, isLoading } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationService.getById(id),
  });

  const { data: history } = useQuery({
    queryKey: ['application-history', id],
    queryFn: () => applicationService.getHistory(id),
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      reviewService.create(app!.agencyId, {
        rating,
        title: reviewTitle || undefined,
        comment: reviewComment,
        applicationId: app!.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['agency-reviews', app?.agencyId] });
      setReviewTitle('');
      setReviewComment('');
      toast.success('Thank you! Your verified review has been submitted.');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to submit review';
      toast.error(msg);
    },
  });

  if (isLoading) {
    return <LoadingSpinner label="Loading application timeline..." />;
  }

  if (!app) {
    return (
      <div className="space-y-4">
        <Link
          href="/student/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Applications
        </Link>
        <p className="text-sm text-slate-500">Application not found.</p>
      </div>
    );
  }

  const timeline = history ?? app.statusHistory ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/student/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Applications
      </Link>

      {paymentStatus === 'success' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            <strong>bKash Payment Completed!</strong>
            {trxId ? ` Transaction ID: ${trxId}` : ''}
          </span>
        </div>
      )}

      {paymentStatus === 'failed' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>
            <strong>bKash Payment Failed or Cancelled.</strong> Your application is
            saved; you can retry payment with the agency.
          </span>
        </div>
      )}

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold text-[#2E75B6]">
                {app.referenceCode}
              </span>
              <h1 className="mt-1 text-xl font-bold text-[#1E3A5F]">
                {app.university?.name ?? app.country?.name} —{' '}
                {app.program?.name ?? 'General Study Application'}
              </h1>
              <p className="text-sm text-slate-500">
                Consultancy: {app.agency?.name ?? 'N/A'} • Intake: {app.intake}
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
          {timeline.length === 0 ? (
            <p className="text-sm text-slate-500">No status history recorded yet.</p>
          ) : (
            <ol className="relative border-l border-slate-200 ml-3 space-y-6">
              {timeline.map((item) => (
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
                  {item.remarks && (
                    <p className="mt-1 text-sm text-slate-700">{item.remarks}</p>
                  )}
                  <p className="text-xs text-slate-400">
                    Updated by: {item.changedByRole}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      {/* Review Agency Section (when Accepted or Completed) */}
      {(app.status === 'COMPLETED' || app.status === 'ACCEPTED') && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {app.review
                ? `Your Review for ${app.agency?.name ?? 'Agency'}`
                : `Rate & Review ${app.agency?.name ?? 'Agency'}`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {app.review ? (
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-amber-500 text-sm font-semibold">
                  {'★'.repeat(app.review.rating)}
                  {'☆'.repeat(5 - app.review.rating)}
                </div>
                {app.review.title && (
                  <p className="font-semibold text-slate-900">{app.review.title}</p>
                )}
                <p className="text-sm text-slate-600">{app.review.comment}</p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  reviewMutation.mutate();
                }}
                className="space-y-4"
              >
                <div>
                  <Label>Rating</Label>
                  <div className="mt-1 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-0.5 transition-transform hover:scale-110"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Review Title (Optional)</Label>
                  <Input
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g., Smooth visa process and helpful counselor"
                  />
                </div>
                <div>
                  <Label>Your Experience (Min 10 characters)</Label>
                  <Textarea
                    required
                    minLength={10}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share how this agency helped you with your application..."
                  />
                </div>
                <Button type="submit" disabled={reviewMutation.isPending}>
                  {reviewMutation.isPending ? 'Submitting...' : 'Submit Verified Review'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
