'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const MONTHLY_APPS = [
  { month: 'Aug', applications: 42 },
  { month: 'Sep', applications: 68 },
  { month: 'Oct', applications: 85 },
  { month: 'Nov', applications: 74 },
  { month: 'Dec', applications: 96 },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Platform Overview &amp; Analytics
        </h1>
        <p className="text-sm text-slate-500">
          Monitor platform growth, pending agency verifications, and student
          applications.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Total Students</p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A5F]">1,240</p>
            <p className="mt-1 text-xs text-emerald-600">+14% this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Pending Agencies</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">4</p>
            <p className="mt-1 text-xs text-slate-400">Awaiting verification</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">Total Applications</p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A5F]">365</p>
            <p className="mt-1 text-xs text-slate-400">192 accepted</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500">AI Eligibility Runs</p>
            <p className="mt-1 text-2xl font-bold text-[#2E75B6]">2,810</p>
            <p className="mt-1 text-xs text-slate-400">Students only</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Monthly Student Applications Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_APPS}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="applications" fill="#1E3A5F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
