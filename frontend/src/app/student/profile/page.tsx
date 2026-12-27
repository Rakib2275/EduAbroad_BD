'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Camera, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { studentService } from '@/services/student.service';
import { useAuthStore } from '@/store/auth.store';
import { DegreeLevel } from '@/types';
import { formatCurrencyUsd } from '@/lib/utils';

export default function StudentProfilePage() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [ielts, setIelts] = useState('');
  const [budget, setBudget] = useState('');
  const [degree, setDegree] = useState<DegreeLevel>('MASTER');
  const [intake, setIntake] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (profile || user) {
      setFullName(profile?.user?.fullName ?? user?.fullName ?? '');
      setCity(profile?.currentCity ?? '');
      setIelts(
        profile?.ieltsOverall !== null && profile?.ieltsOverall !== undefined
          ? String(profile.ieltsOverall)
          : ''
      );
      setBudget(
        profile?.maxAnnualBudgetUsd !== null &&
          profile?.maxAnnualBudgetUsd !== undefined
          ? String(profile.maxAnnualBudgetUsd)
          : ''
      );
      setDegree(profile?.preferredDegree ?? 'MASTER');
      setIntake(profile?.preferredIntake ?? '');
      setBio(profile?.bio ?? '');
    }
  }, [profile, user]);

  const updateMutation = useMutation({
    mutationFn: () =>
      studentService.updateProfile({
        ...(fullName.trim() && { fullName: fullName.trim() }),
        ...(city.trim() && { currentCity: city.trim() }),
        ...(ielts !== '' && { ieltsOverall: Number(ielts) }),
        ...(budget !== '' && { maxAnnualBudgetUsd: Number(budget) }),
        preferredDegree: degree,
        ...(intake.trim() && { preferredIntake: intake.trim() }),
        ...(bio.trim() && { bio: bio.trim() }),
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      if (user && fullName.trim()) {
        setUser({ ...user, fullName: fullName.trim() });
      }
      if (updated?.user?.fullName && user) {
        setUser({ ...user, fullName: updated.user.fullName });
      }
      setIsEditing(false);
      toast.success('Student profile updated!');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update profile';
      toast.error(msg);
    },
  });

  const photoMutation = useMutation({
    mutationFn: (file: File) => studentService.updateProfilePicture(file),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      if (user && data?.profilePictureUrl) {
        setUser({ ...user, avatarUrl: data.profilePictureUrl });
      }
      toast.success('Profile picture updated!');
    },
    onError: () => toast.error('Failed to update profile picture'),
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading your profile..." />;
  }

  const displayName = profile?.user?.fullName ?? user?.fullName ?? 'Student';
  const avatarUrl = profile?.profilePictureUrl ?? user?.avatarUrl;
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">My Profile</h1>
        <p className="text-sm text-slate-500">
          Keep your English test scores and annual budget updated for accurate AI matches.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-16 w-16 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EBF3FA] text-xl font-bold text-[#1E3A5F]">
                {initials || 'ST'}
              </div>
            )}
            <div>
              <h2 className="font-semibold text-slate-900">{displayName}</h2>
              <p className="text-xs text-slate-500">
                {profile?.nationality || 'Bangladeshi'} Student
                {profile?.currentCity ? ` • ${profile.currentCity}` : ''}
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <Camera className="h-4 w-4" />
            {photoMutation.isPending ? 'Uploading...' : 'Change Photo'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) photoMutation.mutate(file);
              }}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle>Personal, Language &amp; Study Preferences</CardTitle>
          {!isEditing ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="h-3.5 w-3.5" />
              Update Profile
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(false)}
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {!isEditing ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs text-slate-400">Full Name</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {displayName}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs text-slate-400">Current City</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {profile?.currentCity || 'Not set'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs text-slate-400">IELTS Overall Score</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {profile?.ieltsOverall !== null &&
                    profile?.ieltsOverall !== undefined
                      ? profile.ieltsOverall
                      : 'Not set'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs text-slate-400">Max Annual Budget (USD)</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {profile?.maxAnnualBudgetUsd !== null &&
                    profile?.maxAnnualBudgetUsd !== undefined
                      ? formatCurrencyUsd(profile.maxAnnualBudgetUsd)
                      : 'Not set'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs text-slate-400">Preferred Degree Level</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {profile?.preferredDegree || 'Not set'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs text-slate-400">Target Intake</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {profile?.preferredIntake || 'Not set'}
                  </p>
                </div>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="text-xs text-slate-400">Short Bio / Study Goals</p>
                <p className="mt-0.5 text-sm text-slate-700 leading-relaxed">
                  {profile?.bio || 'No bio added yet.'}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Full Name</Label>
                  <Input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Current City</Label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Dhaka"
                  />
                </div>
                <div>
                  <Label>IELTS Overall Score</Label>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={ielts}
                    onChange={(e) => setIelts(e.target.value)}
                    placeholder="e.g., 6.5"
                  />
                </div>
                <div>
                  <Label>Max Annual Budget (USD)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g., 22000"
                  />
                </div>
                <div>
                  <Label>Preferred Degree Level</Label>
                  <Select
                    value={degree}
                    onChange={(e) => setDegree(e.target.value as DegreeLevel)}
                  >
                    <option value="BACHELOR">Bachelor</option>
                    <option value="MASTER">Master</option>
                    <option value="PHD">PhD</option>
                  </Select>
                </div>
                <div>
                  <Label>Target Intake</Label>
                  <Input
                    value={intake}
                    onChange={(e) => setIntake(e.target.value)}
                    placeholder="e.g., September 2026"
                  />
                </div>
              </div>
              <div>
                <Label>Short Bio / Study Goals</Label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your academic background and study abroad goals..."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
