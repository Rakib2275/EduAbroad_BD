'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { adminService } from '@/services/admin.service';
import { formatDate } from '@/lib/utils';

export default function AdminAuditLogsPage() {
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => adminService.getAuditLogs(),
  });

  const logs = res?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Immutable Audit Logs</h1>
        <p className="text-sm text-slate-500">
          Every critical admin action is recorded for compliance and accountability.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading audit logs..." />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit logs yet"
          description="Admin actions will be recorded here."
        />
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Admin</th>
                  <th className="px-5 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#1E3A5F]">
                      {log.action}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {log.targetType} ({log.targetId})
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {log.admin?.fullName ?? log.admin?.email ?? 'Admin'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
