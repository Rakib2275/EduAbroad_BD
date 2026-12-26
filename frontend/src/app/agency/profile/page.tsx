'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { agencyService } from '@/services/agency.service';
import { formatCurrencyBdt } from '@/lib/utils';

export default function AgencyProfilePage() {
  const queryClient = useQueryClient();

  const { data: agency, isLoading } = useQuery({
    queryKey: ['agency-profile'],
    queryFn: agencyService.getOwnProfile,
  });

  const { data: services } = useQuery({
    queryKey: ['agency-services'],
    queryFn: agencyService.listServices,
  });

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [description, setDescription] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newFee, setNewFee] = useState('');

  useEffect(() => {
    if (agency) {
      setName(agency.name ?? '');
      setCity(agency.city ?? '');
      setPhone(agency.phone ?? '');
      setWebsite(agency.website ?? '');
      setOfficeAddress(agency.officeAddress ?? '');
      setDescription(agency.description ?? '');
    }
  }, [agency]);

  const updateProfileMutation = useMutation({
    mutationFn: () =>
      agencyService.updateOwnProfile({
        name,
        city,
        phone,
        website: website || undefined,
        officeAddress,
        description: description || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-profile'] });
      toast.success('Agency profile updated!');
    },
    onError: () => toast.error('Failed to update agency profile'),
  });

  const uploadDocMutation = useMutation({
    mutationFn: (file: File) =>
      agencyService.uploadDocument('Trade License', 'TRADE_LICENSE', file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-profile'] });
      toast.success('Verification document uploaded for Admin review!');
    },
    onError: () => toast.error('Failed to upload document'),
  });

  const addServiceMutation = useMutation({
    mutationFn: () =>
      agencyService.addService({
        title: newTitle,
        feeBdt: Number(newFee) || 0,
        isActive: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-services'] });
      setNewTitle('');
      setNewFee('');
      toast.success('Service added!');
    },
    onError: () => toast.error('Failed to add service'),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: (serviceId: string) => agencyService.deleteService(serviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-services'] });
      toast.success('Service removed');
    },
    onError: () => toast.error('Failed to remove service'),
  });

  if (isLoading) {
    return <LoadingSpinner label="Loading agency profile..." />;
  }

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
              updateProfileMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Agency Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <Label>Contact Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <Label>Website</Label>
                <Input value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Office Address</Label>
              <Input
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
              />
            </div>
            <div>
              <Label>About / Tagline</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
              </Button>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-4 w-4" />
                {uploadDocMutation.isPending ? 'Uploading...' : 'Upload Trade License'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      uploadDocMutation.mutate(file);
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
            {(services ?? []).map((srv) => (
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
                  disabled={deleteServiceMutation.isPending}
                  onClick={() => deleteServiceMutation.mutate(srv.id)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addServiceMutation.mutate();
            }}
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
            <Button
              type="submit"
              variant="secondary"
              disabled={addServiceMutation.isPending}
            >
              <Plus className="h-4 w-4" />
              {addServiceMutation.isPending ? 'Adding...' : 'Add Service'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
