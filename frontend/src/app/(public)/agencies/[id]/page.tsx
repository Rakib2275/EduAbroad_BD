'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Star,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import {
  MOCK_AGENCIES,
  MOCK_COUNTRIES,
  MOCK_COUNTRY_VISA_STATS,
  MOCK_REVIEWS,
} from '@/data/mockData';
import { formatCurrencyBdt, formatDate } from '@/lib/utils';

export default function AgencyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const agency = MOCK_AGENCIES.find((a) => a.id === id) ?? MOCK_AGENCIES[0];
  const reviews = MOCK_REVIEWS.filter((r) => r.agencyId === agency.id);

  const [showApply, setShowApply] = useState(false);
  const [consent, setConsent] = useState(false);
  const [countryId, setCountryId] = useState(MOCK_COUNTRIES[0].id);
  const [intake, setIntake] = useState('September 2026');

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      toast.error('Please agree to share your academic documents with this agency.');
      return;
    }
    toast.success(`Application submitted to ${agency.name}!`);
    setShowApply(false);
    setConsent(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/agencies"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1E3A5F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Agencies
      </Link>

      {/* Agency Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EBF3FA] text-xl font-bold text-[#1E3A5F]">
              {agency.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[#1E3A5F]">{agency.name}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin Verified
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{agency.tagline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {agency.officeAddress}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {agency.phone}
                </span>
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> {agency.email}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700 border border-amber-200">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {agency.averageRating.toFixed(1)} ({agency.totalReviews} reviews)
            </div>
            <Button onClick={() => setShowApply((v) => !v)}>
              {showApply ? 'Close Application Form' : 'Apply Now'}
            </Button>
          </div>
        </div>

        {/* Apply Now Inline Form */}
        {showApply && (
          <form
            onSubmit={handleApplySubmit}
            className="mt-6 rounded-xl border border-sky-200 bg-sky-50/40 p-5 space-y-4"
          >
            <h3 className="font-semibold text-[#1E3A5F]">
              Submit Online Application to {agency.name}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Destination Country</Label>
                <Select
                  value={countryId}
                  onChange={(e) => setCountryId(e.target.value)}
                >
                  {MOCK_COUNTRIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Target Intake</Label>
                <Input
                  value={intake}
                  onChange={(e) => setIntake(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <Label>Notes for Counselor (Optional)</Label>
              <Textarea placeholder="Mention preferred universities or scholarship goals..." />
            </div>
            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1E3A5F]"
              />
              <span>
                I consent to share my uploaded academic transcripts, test scores, and
                profile documents with <strong>{agency.name}</strong> for application
                processing.
              </span>
            </label>
            <Button type="submit">Submit Application</Button>
          </form>
        )}
      </div>

      {/* Separate Visa Stats */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
          Visa Statistics Comparison
        </h2>
        <VisaStatsComparisonCard
          countryStats={MOCK_COUNTRY_VISA_STATS.slice(0, 2)}
          agencyStats={agency.visaStatistics ?? []}
        />
      </div>

      {/* Services */}
      {agency.services && agency.services.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
            Consultancy Services &amp; Transparent Fees
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {agency.services.map((srv) => (
              <Card key={srv.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{srv.title}</h3>
                    <span className="rounded-md bg-[#EBF3FA] px-2.5 py-1 text-xs font-bold text-[#1E3A5F]">
                      {formatCurrencyBdt(srv.feeBdt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{srv.description}</p>
                  {srv.estimatedDays && (
                    <p className="mt-2 text-xs text-slate-400">
                      Estimated turnaround: ~{srv.estimatedDays} days
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Verified Reviews */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
          Student Reviews ({reviews.length})
        </h2>
        <div className="space-y-4">
          {reviews.map((rev) => (
            <Card key={rev.id}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {rev.student?.user?.fullName ?? 'Student'}
                    </span>
                    {rev.isVerifiedClient && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Verified Client
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDate(rev.createdAt)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-amber-500 text-xs font-semibold">
                  {'★'.repeat(rev.rating)}
                  {'☆'.repeat(5 - rev.rating)}
                </div>
                {rev.title && (
                  <h4 className="mt-2 font-medium text-slate-900">{rev.title}</h4>
                )}
                <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                {rev.response && (
                  <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 border-l-2 border-[#2E75B6]">
                    <span className="font-semibold text-[#1E3A5F]">
                      Agency Response:
                    </span>{' '}
                    {rev.response.message}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
