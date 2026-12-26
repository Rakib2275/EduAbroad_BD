'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { MOCK_COUNTRIES, MOCK_UNIVERSITIES } from '@/data/mockData';

export default function AdminUniversitiesPage() {
  const [universities, setUniversities] = useState(MOCK_UNIVERSITIES);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [countryId, setCountryId] = useState(MOCK_COUNTRIES[0].id);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const country = MOCK_COUNTRIES.find((c) => c.id === countryId);
    setUniversities((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        countryId,
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        city,
        isPublic: true,
        scholarshipAvailable: true,
        country,
      },
    ]);
    setName('');
    setCity('');
    toast.success('University added!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Manage Universities &amp; Programs
        </h1>
        <p className="text-sm text-slate-500">
          Create and maintain university listings and degree programs.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add University</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-4">
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="University name"
            />
            <Input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
            />
            <Select value={countryId} onChange={(e) => setCountryId(e.target.value)}>
              {MOCK_COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Button type="submit">
              <Plus className="h-4 w-4" /> Add University
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {universities.map((u) => (
          <Card key={u.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{u.name}</h3>
                <p className="text-xs text-slate-500">
                  {u.city}, {u.country?.name} • {u.programs?.length ?? 0} programs
                </p>
              </div>
              {u.qsRanking && (
                <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  QS #{u.qsRanking}
                </span>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
