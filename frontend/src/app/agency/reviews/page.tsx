'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MOCK_REVIEWS } from '@/data/mockData';
import { formatDate } from '@/lib/utils';

export default function AgencyReviewsPage() {
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const handleReply = (reviewId: string) => {
    const msg = replyText[reviewId]?.trim();
    if (!msg) return;
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              response: {
                id: `resp-${Date.now()}`,
                message: msg,
                createdAt: new Date().toISOString(),
              },
            }
          : r
      )
    );
    setReplyText((p) => ({ ...p, [reviewId]: '' }));
    toast.success('Response posted!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Student Reviews</h1>
        <p className="text-sm text-slate-500">
          View feedback from your students and post official responses.
        </p>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <Card key={rev.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">
                    {rev.student?.user?.fullName}
                  </span>
                  {rev.isVerifiedClient && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Verified Client
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  {formatDate(rev.createdAt)}
                </span>
              </div>
              <p className="text-sm text-slate-700">{rev.comment}</p>
              {rev.response ? (
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 border-l-2 border-[#2E75B6]">
                  <strong>Your Response:</strong> {rev.response.message}
                </div>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Input
                    value={replyText[rev.id] ?? ''}
                    onChange={(e) =>
                      setReplyText((p) => ({ ...p, [rev.id]: e.target.value }))
                    }
                    placeholder="Write a polite response..."
                  />
                  <Button size="sm" onClick={() => handleReply(rev.id)}>
                    Reply
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
