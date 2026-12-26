'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Building2, GraduationCap, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleSignInButton } from '@/components/shared/GoogleSignInButton';
import { getDashboardPathByRole, useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [roleTab, setRoleTab] = useState<'STUDENT' | 'AGENCY'>('STUDENT');
  const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [otp, setOtp] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Verification OTP sent to ${email}`);
    setStep('OTP');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }

    setAuth(
      {
        id: `new-${roleTab.toLowerCase()}`,
        email,
        fullName: fullName || 'New User',
        role: roleTab,
        status: 'ACTIVE',
        isEmailVerified: true,
        studentId: roleTab === 'STUDENT' ? 'st-1' : null,
        agency:
          roleTab === 'AGENCY'
            ? { id: 'ag-new', name: agencyName || 'New Agency', status: 'PENDING' }
            : null,
      },
      'demo-access-token',
      'demo-refresh-token'
    );

    toast.success('Email verified! Welcome to EduAbroad BD.');
    router.push(getDashboardPathByRole(roleTab));
  };

  if (step === 'OTP') {
    return (
      <Card className="border-slate-200/90 shadow-md">
        <CardContent className="p-6 sm:p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-[#2E75B6]">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#1E3A5F]">
            Verify your email address
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            We sent a 6-digit verification code to <strong>{email}</strong>
          </p>

          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4 text-left">
            <div>
              <Label>6-Digit Verification Code</Label>
              <Input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="539388"
                className="text-center text-lg font-semibold tracking-[0.4em]"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Verify &amp; Create Account
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => setStep('FORM')}
              className="hover:text-[#1E3A5F]"
            >
              Change email
            </button>
            <button
              type="button"
              onClick={() => toast.success('A new 6-digit OTP has been sent!')}
              className="font-semibold text-[#2E75B6] hover:underline"
            >
              Resend code
            </button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200/90 shadow-md">
      <CardContent className="p-6 sm:p-8">
        <div className="text-center mb-5">
          <h1 className="text-2xl font-bold text-[#1E3A5F]">Create an account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Choose your account type to get started
          </p>
        </div>

        {/* Role Tabs */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setRoleTab('STUDENT')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all',
              roleTab === 'STUDENT'
                ? 'bg-white text-[#1E3A5F] shadow-sm font-semibold'
                : 'text-slate-600'
            )}
          >
            <GraduationCap className="h-4 w-4" />
            Student
          </button>
          <button
            type="button"
            onClick={() => setRoleTab('AGENCY')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all',
              roleTab === 'AGENCY'
                ? 'bg-white text-[#1E3A5F] shadow-sm font-semibold'
                : 'text-slate-600'
            )}
          >
            <Building2 className="h-4 w-4" />
            Agency
          </button>
        </div>

        {roleTab === 'STUDENT' && (
          <>
            <GoogleSignInButton label="Sign up with Google" />
            <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
          </>
        )}

        {roleTab === 'AGENCY' && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            New agencies start as <strong>PENDING</strong> and require Admin document
            approval before appearing publicly.
          </div>
        )}

        <form onSubmit={handleSendOtp} className="space-y-3.5">
          <div>
            <Label>{roleTab === 'AGENCY' ? 'Contact Person Name' : 'Full Name'}</Label>
            <Input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Rakib Hasan"
            />
          </div>

          {roleTab === 'AGENCY' && (
            <>
              <div>
                <Label>Agency Name</Label>
                <Input
                  required
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="e.g., Global Scholar Consultancy BD"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>City</Label>
                  <Input required placeholder="Dhaka" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input required placeholder="+88017..." />
                </div>
              </div>
              <div>
                <Label>Office Address</Label>
                <Input required placeholder="Road 11, Banani, Dhaka" />
              </div>
            </>
          )}

          <div>
            <Label>Email Address</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <Label>Password</Label>
            <Input type="password" required minLength={8} placeholder="Min 8 characters" />
          </div>

          <Button type="submit" className="w-full mt-2">
            Continue &amp; Send Email OTP
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#2E75B6] hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
