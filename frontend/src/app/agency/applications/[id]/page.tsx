'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_APPLICATIONS } from '@/data/mockData';
import { ApplicationStatus } from '@/types';

export default function AgencyApplicationDetailPage() {
  const app = MOCK_APPLICATIONS[0];
  const [status, setStatus] = useState<ApplicationStatus>(app.status);
  const [remarks, setRemarks] = useState('');

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Application status updated to ${status}`);
  };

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
              Tanvir Ahmed — {app.university?.name}
            </h1>
            <p className="text-sm text-slate-500">
              {app.program?.name} • Intake: {app.intake}
            </p>
            <p className="mt-2 text-xs text-emerald-700 font-medium">
              ✓ Document sharing consent granted by student
            </p>
          </div>
          <StatusBadge status={status} />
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
            <Button type="submit">Update Status</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
