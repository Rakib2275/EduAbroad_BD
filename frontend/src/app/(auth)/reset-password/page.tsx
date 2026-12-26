'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ResetPasswordPage() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Password updated successfully! Please sign in.');
    router.push('/login');
  };

  return (
    <Card className="border-slate-200/90 shadow-md">
      <CardContent className="p-6 sm:p-8">
        <h1 className="text-xl font-bold text-[#1E3A5F] text-center">
          Reset Password
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label>Reset Token</Label>
            <Input required placeholder="Paste token from email" />
          </div>
          <div>
            <Label>New Password</Label>
            <Input type="password" required minLength={8} placeholder="••••••••" />
          </div>
          <Button type="submit" className="w-full">
            Update Password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
