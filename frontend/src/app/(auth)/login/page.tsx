'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleSignInButton } from '@/components/shared/GoogleSignInButton';
import { authService } from '@/services/auth.service';
import { getDashboardPathByRole, useAuthStore } from '@/store/auth.store';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginMutation = useMutation({
    mutationFn: () => authService.login({ email, password }),
    onSuccess: (res) => {
      const payload = res.data;
      if (!payload) return;
      setAuth(payload.user, payload.tokens.accessToken, payload.tokens.refreshToken);
      toast.success(`Signed in as ${payload.user.fullName}`);
      router.push(payload.redirectTo || getDashboardPathByRole(payload.user.role));
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid email or password';
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate();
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

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div>
            <Label>Email address</Label>
            <Input
              type="email"
              name="login_email"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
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
              name="login_password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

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
