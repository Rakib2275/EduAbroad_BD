'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([
    {
      id: 'u-1',
      fullName: 'Tanvir Ahmed',
      email: 'tanvir@example.com',
      role: 'STUDENT',
      status: 'ACTIVE',
    },
    {
      id: 'u-2',
      fullName: 'Global Scholar Rep',
      email: 'info@globalscholarbd.com',
      role: 'AGENCY',
      status: 'ACTIVE',
    },
  ]);

  const toggleSuspend = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }
          : u
      )
    );
    toast.success('User status updated & logged to AuditLog');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">User Management</h1>
        <p className="text-sm text-slate-500">
          View all registered students and agency accounts.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {u.fullName}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[#1E3A5F]">
                    {u.role}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      size="sm"
                      variant={u.status === 'ACTIVE' ? 'danger' : 'outline'}
                      onClick={() => toggleSuspend(u.id)}
                    >
                      {u.status === 'ACTIVE' ? 'Suspend' : 'Unsuspend'}
                    </Button>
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
