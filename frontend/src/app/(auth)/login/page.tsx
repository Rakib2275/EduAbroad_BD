'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleSignInButton } from '@/components/shared/GoogleSignInButton';
import { getDashboardPathByRole, useAuthStore } from '@/store/auth.store';
import { Role } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handlePreviewLogin = (role: Role) => {
    const names: Record<Role, string> = {
      STUDENT: 'Tanvir Ahmed',
      AGENCY: 'Global Scholar Consultancy BD',
      ADMIN: 'Super Admin 1',
    };
    setAuth(
      {
        id: `demo-${role.toLowerCase()}`,
        email: email || `${role.toLowerCase()}@eduabroadbd.com`,
        fullName: names[role],
        role,
        status: 'ACTIVE',
        isEmailVerified: true,
        studentId: role === 'STUDENT' ? 'st-1' : null,
        agency:
          role === 'AGENCY'
            ? { id: 'ag-1', name: 'Global Scholar Consultancy BD', status: 'APPROVED' }
            : null,
      },
      'demo-access-token',
      'demo-refresh-token'
    );
    toast.success(`Signed in as ${names[role]}`);
    router.push(getDashboardPathByRole(role));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handlePreviewLogin('STUDENT');
  };

  return (
    <Card className="border-slate-200/90 shadow-md">
      <CardContent className="p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#1E3A5F]">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to your EduAbroad BD account
          </p>
        </div>

        <GoogleSignInButton label="Continue with Google" />

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          <span>OR</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Email address</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="mb-0">Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#2E75B6] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-center mb-2">
            UI Preview Quick Access
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handlePreviewLogin('STUDENT')}
            >
              Student
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handlePreviewLogin('AGENCY')}
            >
              Agency
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handlePreviewLogin('ADMIN')}
            >
              Admin
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to EduAbroad BD?{' '}
          <Link
            href="/register"
            className="font-semibold text-[#2E75B6] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
