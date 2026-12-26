'use client';

import { Card, CardContent } from '@/components/ui/card';

const MOCK_LOGS = [
  {
    id: 'log-1',
    action: 'APPROVE_AGENCY',
    targetType: 'Agency',
    targetId: 'ag-1',
    admin: 'Super Admin 1',
    time: '20 Dec 2026, 11:15 AM',
  },
  {
    id: 'log-2',
    action: 'VERIFY_AGENCY_VISA_STAT',
    targetType: 'VisaStatistics',
    targetId: 'vs-ag-1',
    admin: 'Super Admin 1',
    time: '19 Dec 2026, 04:40 PM',
  },
];

export default function AdminAuditLogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Immutable Audit Logs</h1>
        <p className="text-sm text-slate-500">
          Every critical admin action is recorded for compliance and accountability.
        </p>
      </div>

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
              {MOCK_LOGS.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#1E3A5F]">
                    {log.action}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {log.targetType} ({log.targetId})
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{log.admin}</td>
                  <td className="px-5 py-3.5 text-slate-500">{log.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
