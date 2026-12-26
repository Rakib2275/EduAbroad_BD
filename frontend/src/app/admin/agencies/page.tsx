'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { adminService } from '@/services/admin.service';

export default function AdminAgenciesPage() {
  const queryClient = useQueryClient();

  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-agencies'],
    queryFn: () => adminService.listAgencies(),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminService.approveAgency(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      toast.success('Agency approved & AuditLog recorded');
    },
    onError: () => toast.error('Failed to approve agency'),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) =>
      adminService.rejectAgency(id, 'Rejected by admin review'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      toast.success('Agency rejected & AuditLog recorded');
    },
    onError: () => toast.error('Failed to reject agency'),
  });

  const suspendMutation = useMutation({
    mutationFn: (id: string) =>
      adminService.suspendAgency(id, 'Suspended by admin'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      toast.success('Agency suspended & AuditLog recorded');
    },
    onError: () => toast.error('Failed to suspend agency'),
  });

  const agencies = res?.data ?? [];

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

      {isLoading ? (
        <LoadingSpinner label="Loading agencies..." />
      ) : agencies.length === 0 ? (
        <EmptyState title="No agencies found" description="Registered agencies will appear here." />
      ) : (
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
                      disabled={approveMutation.isPending}
                      onClick={() => approveMutation.mutate(ag.id)}
                    >
                      Approve
                    </Button>
                  )}
                  {ag.status === 'PENDING' && (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={rejectMutation.isPending}
                      onClick={() => rejectMutation.mutate(ag.id)}
                    >
                      Reject
                    </Button>
                  )}
                  {ag.status === 'APPROVED' && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={suspendMutation.isPending}
                      onClick={() => suspendMutation.mutate(ag.id)}
                    >
                      Suspend
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
