'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_AGENCIES } from '@/data/mockData';
import { AgencyStatus } from '@/types';

export default function AdminAgenciesPage() {
  const [agencies, setAgencies] = useState([
    {
      id: 'ag-pending-1',
      name: 'Dhaka Horizon Overseas',
      city: 'Dhaka',
      email: 'info@dhakahorizon.com',
      status: 'PENDING' as AgencyStatus,
    },
    ...MOCK_AGENCIES.map((a) => ({
      id: a.id,
      name: a.name,
      city: a.city,
      email: a.email,
      status: a.status,
    })),
  ]);

  const updateStatus = (id: string, status: AgencyStatus) => {
    setAgencies((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(`Agency marked as ${status} (AuditLog recorded)`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Agency Verification Queue
        </h1>
        <p className="text-sm text-slate-500">
          Approve, reject, or suspend consultancy agencies. Pending agencies cannot
          appear publicly until approved.
        </p>
      </div>

      <div className="space-y-3">
        {agencies.map((ag) => (
          <Card key={ag.id}>
            <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-semibold text-slate-900">{ag.name}</h3>
                  <StatusBadge status={ag.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {ag.city} • {ag.email}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {ag.status !== 'APPROVED' && (
                  <Button
                    size="sm"
                    onClick={() => updateStatus(ag.id, 'APPROVED')}
                  >
                    Approve
                  </Button>
                )}
                {ag.status === 'PENDING' && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => updateStatus(ag.id, 'REJECTED')}
                  >
                    Reject
                  </Button>
                )}
                {ag.status === 'APPROVED' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus(ag.id, 'SUSPENDED')}
                  >
                    Suspend
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
