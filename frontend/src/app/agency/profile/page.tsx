'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MOCK_AGENCIES } from '@/data/mockData';
import { formatCurrencyBdt } from '@/lib/utils';

export default function AgencyProfilePage() {
  const agency = MOCK_AGENCIES[0];
  const [services, setServices] = useState(agency.services ?? []);
  const [newTitle, setNewTitle] = useState('');
  const [newFee, setNewFee] = useState('');

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    setServices((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}`,
        agencyId: agency.id,
        title: newTitle,
        feeBdt: Number(newFee) || 0,
        isActive: true,
      },
    ]);
    setNewTitle('');
    setNewFee('');
    toast.success('Service added!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Agency Profile, Documents &amp; Services
        </h1>
        <p className="text-sm text-slate-500">
          Keep your consultancy information, verification documents, and transparent
          fee schedule up to date.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Organization Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success('Agency profile updated!');
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Agency Name</Label>
                <Input defaultValue={agency.name} />
              </div>
              <div>
                <Label>City</Label>
                <Input defaultValue={agency.city} />
              </div>
              <div>
                <Label>Contact Phone</Label>
                <Input defaultValue={agency.phone} />
              </div>
              <div>
                <Label>Website</Label>
                <Input defaultValue={agency.website ?? ''} />
              </div>
            </div>
            <div>
              <Label>Office Address</Label>
              <Input defaultValue={agency.officeAddress} />
            </div>
            <div>
              <Label>About / Tagline</Label>
              <Textarea defaultValue={agency.description ?? ''} />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit">Save Profile</Button>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-4 w-4" />
                Upload Trade License
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      toast.success('Verification document uploaded for Admin review!');
                    }
                  }}
                />
              </label>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Consultancy Services</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2.5">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{srv.title}</p>
                  <p className="text-xs text-slate-500">
                    Fee: {formatCurrencyBdt(srv.feeBdt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setServices((s) => s.filter((x) => x.id !== srv.id));
                    toast.success('Service removed');
                  }}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddService}
            className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3"
          >
            <Input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="New service title..."
            />
            <Input
              type="number"
              value={newFee}
              onChange={(e) => setNewFee(e.target.value)}
              placeholder="Fee in BDT (e.g., 15000)"
            />
            <Button type="submit" variant="secondary">
              <Plus className="h-4 w-4" /> Add Service
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
