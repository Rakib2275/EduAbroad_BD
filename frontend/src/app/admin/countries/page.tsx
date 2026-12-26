'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MOCK_COUNTRIES } from '@/data/mockData';

export default function AdminCountriesPage() {
  const [countries, setCountries] = useState(MOCK_COUNTRIES);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setCountries((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        name,
        code: code.toUpperCase(),
        currency: 'USD',
        prPathwayAvailable: true,
        isActive: true,
      },
    ]);
    setName('');
    setCode('');
    toast.success('Country added!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Manage Countries</h1>
        <p className="text-sm text-slate-500">
          Add or edit study destination countries.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Destination Country</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-3">
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Country name (e.g., Ireland)"
            />
            <Input
              required
              maxLength={4}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ISO Code (e.g., IE)"
            />
            <Button type="submit">
              <Plus className="h-4 w-4" /> Add Country
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {countries.map((c) => (
          <Card key={c.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{c.name}</h3>
                <p className="text-xs text-slate-500">
                  Code: {c.code} • Currency: {c.currency}
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Active
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
