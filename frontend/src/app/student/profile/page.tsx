'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function StudentProfilePage() {
  const [fullName, setFullName] = useState('Tanvir Ahmed');
  const [city, setCity] = useState('Dhaka');
  const [ielts, setIelts] = useState('6.5');
  const [budget, setBudget] = useState('22000');
  const [degree, setDegree] = useState('MASTER');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Student profile updated!');
  };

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
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EBF3FA] text-xl font-bold text-[#1E3A5F]">
              TA
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">{fullName}</h2>
              <p className="text-xs text-slate-500">Bangladeshi Student • {city}</p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <Camera className="h-4 w-4" />
            Change Photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={() => toast.success('Profile picture updated!')}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personal, Language &amp; Study Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <Label>Current City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <Label>IELTS Overall Score</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={ielts}
                  onChange={(e) => setIelts(e.target.value)}
                />
              </div>
              <div>
                <Label>Max Annual Budget (USD)</Label>
                <Input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </div>
              <div>
                <Label>Preferred Degree Level</Label>
                <Select value={degree} onChange={(e) => setDegree(e.target.value)}>
                  <option value="BACHELOR">Bachelor</option>
                  <option value="MASTER">Master</option>
                  <option value="PHD">PhD</option>
                </Select>
              </div>
              <div>
                <Label>Target Intake</Label>
                <Input defaultValue="September 2026" />
              </div>
            </div>
            <div>
              <Label>Short Bio / Study Goals</Label>
              <Textarea defaultValue="Computer Science graduate aiming for Data Science / AI Master programs in Europe or UK." />
            </div>
            <Button type="submit">Save Profile Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
