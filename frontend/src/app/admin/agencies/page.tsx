'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Eye,
  X,
  MapPin,
  Phone,
  Mail,
  Globe,
  FileText,
  ExternalLink,
  Calendar,
  Hash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { adminService } from '@/services/admin.service';
import { Agency } from '@/types';
import { formatCurrencyBdt } from '@/lib/utils';

export default function AdminAgenciesPage() {
  const queryClient = useQueryClient();
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);

  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-agencies'],
    queryFn: () => adminService.listAgencies(),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminService.approveAgency(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      setSelectedAgency(null);
      toast.success('Agency approved & AuditLog recorded');
    },
    onError: () => toast.error('Failed to approve agency'),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) =>
      adminService.rejectAgency(id, 'Rejected by admin review'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      setSelectedAgency(null);
      toast.success('Agency rejected & AuditLog recorded');
    },
    onError: () => toast.error('Failed to reject agency'),
  });

  const suspendMutation = useMutation({
    mutationFn: (id: string) =>
      adminService.suspendAgency(id, 'Suspended by admin'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      setSelectedAgency(null);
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
          Inspect agency details &amp; verification documents, then approve, reject, or
          suspend consultancy agencies.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading agencies..." />
      ) : agencies.length === 0 ? (
        <EmptyState
          title="No agencies found"
          description="Registered agencies will appear here."
        />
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
                    {ag.phone ? ` • ${ag.phone}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedAgency(ag)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </Button>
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

      {/* Agency Details Modal */}
      {selectedAgency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-[#1E3A5F]">
                  {selectedAgency.name}
                </h2>
                <StatusBadge status={selectedAgency.status} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedAgency(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6 text-sm">
              {/* Contact & Location */}
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
                {selectedAgency.user?.fullName && (
                  <div>
                    <span className="text-xs text-slate-400">Contact Person</span>
                    <p className="font-medium text-slate-900">
                      {selectedAgency.user.fullName}
                    </p>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-xs text-slate-400">Email</span>
                    <p className="font-medium text-slate-900">{selectedAgency.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-xs text-slate-400">Phone</span>
                    <p className="font-medium text-slate-900">{selectedAgency.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-xs text-slate-400">Address</span>
                    <p className="font-medium text-slate-900">
                      {selectedAgency.officeAddress}, {selectedAgency.city}
                    </p>
                  </div>
                </div>
                {selectedAgency.registrationNumber && (
                  <div className="flex items-start gap-2">
                    <Hash className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <span className="text-xs text-slate-400">Registration No.</span>
                      <p className="font-medium text-slate-900">
                        {selectedAgency.registrationNumber}
                      </p>
                    </div>
                  </div>
                )}
                {selectedAgency.establishedYear && (
                  <div className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <span className="text-xs text-slate-400">Established</span>
                      <p className="font-medium text-slate-900">
                        {selectedAgency.establishedYear}
                      </p>
                    </div>
                  </div>
                )}
                {selectedAgency.website && (
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <Globe className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <span className="text-xs text-slate-400">Website</span>
                      <p>
                        <a
                          href={selectedAgency.website}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-[#2E75B6] hover:underline"
                        >
                          {selectedAgency.website}
                        </a>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              {selectedAgency.description && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    About Agency
                  </h3>
                  <p className="mt-1.5 text-slate-700 leading-relaxed">
                    {selectedAgency.description}
                  </p>
                </div>
              )}

              {/* Supported Countries */}
              {selectedAgency.supportedCountries?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Supported Countries
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedAgency.supportedCountries.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-xs font-medium text-[#1E3A5F]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Uploaded Verification Documents */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Verification Documents ({selectedAgency.documents?.length ?? 0})
                </h3>
                {!selectedAgency.documents?.length ? (
                  <p className="mt-1.5 text-xs text-slate-500">
                    No verification documents uploaded yet.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {selectedAgency.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#2E75B6]" />
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              {doc.title}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {doc.documentType}
                            </p>
                          </div>
                        </div>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E75B6] hover:underline"
                        >
                          View <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Consultancy Services */}
              {selectedAgency.services && selectedAgency.services.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Listed Services ({selectedAgency.services.length})
                  </h3>
                  <div className="mt-2 space-y-2">
                    {selectedAgency.services.map((srv) => (
                      <div
                        key={srv.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2"
                      >
                        <span className="text-xs font-medium text-slate-800">
                          {srv.title}
                        </span>
                        <span className="text-xs font-semibold text-[#1E3A5F]">
                          {formatCurrencyBdt(srv.feeBdt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedAgency(null)}
              >
                Close
              </Button>
              {selectedAgency.status === 'PENDING' && (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={rejectMutation.isPending}
                  onClick={() => rejectMutation.mutate(selectedAgency.id)}
                >
                  Reject
                </Button>
              )}
              {selectedAgency.status === 'APPROVED' && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={suspendMutation.isPending}
                  onClick={() => suspendMutation.mutate(selectedAgency.id)}
                >
                  Suspend
                </Button>
              )}
              {selectedAgency.status !== 'APPROVED' && (
                <Button
                  size="sm"
                  disabled={approveMutation.isPending}
                  onClick={() => approveMutation.mutate(selectedAgency.id)}
                >
                  Approve Agency
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
