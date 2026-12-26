'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function VerifyEmailPage() {
  const [verified, setVerified] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVerified(true);
    toast.success('Email verified successfully!');
  };

  return (
    <Card className="border-slate-200/90 shadow-md">
      <CardContent className="p-6 sm:p-8 text-center">
        {verified ? (
          <div className="space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="text-xl font-bold text-[#1E3A5F]">Email Verified!</h1>
            <p className="text-sm text-slate-600">
              Your email has been verified. You can now access your dashboard.
            </p>
            <Link href="/login">
              <Button className="w-full">Go to Sign in</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <h1 className="text-xl font-bold text-[#1E3A5F] text-center">
              Verify Email OTP
            </h1>
            <div>
              <Label>Email Address</Label>
              <Input type="email" required placeholder="you@example.com" />
            </div>
            <div>
              <Label>6-Digit OTP</Label>
              <Input required maxLength={6} placeholder="123456" />
            </div>
            <Button type="submit" className="w-full">
              Verify Code
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
