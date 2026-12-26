'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success('Password reset instructions sent to your email.');
  };

  return (
    <Card className="border-slate-200/90 shadow-md">
      <CardContent className="p-6 sm:p-8">
        <h1 className="text-xl font-bold text-[#1E3A5F] text-center">
          Forgot Password
        </h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          Enter your registered email to receive a reset token
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label>Email Address</Label>
            <Input type="email" required placeholder="you@example.com" />
          </div>
          <Button type="submit" className="w-full" disabled={sent}>
            {sent ? 'Reset Email Sent' : 'Send Reset Link'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Remembered your password?{' '}
          <Link href="/login" className="font-semibold text-[#2E75B6] hover:underline">
            Back to Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
