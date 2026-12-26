'use client';

import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MOCK_APPLICATIONS } from '@/data/mockData';
import { formatDate } from '@/lib/utils';

export default function AdminApplicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Platform Applications Monitor
        </h1>
        <p className="text-sm text-slate-500">
          Audit all student applications submitted across verified agencies.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Agency</th>
                <th className="px-5 py-3">Destination</th>
                <th className="px-5 py-3">Intake</th>
                <th className="px-5 py-3">Submitted</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_APPLICATIONS.map((app) => (
                <tr key={app.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#2E75B6]">
                    {app.referenceCode}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {app.agency?.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {app.country?.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{app.intake}</td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {formatDate(app.submittedAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={app.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
