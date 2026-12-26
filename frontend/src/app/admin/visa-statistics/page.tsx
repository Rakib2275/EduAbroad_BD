'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import {
  MOCK_AGENCIES,
  MOCK_COUNTRIES,
  MOCK_COUNTRY_VISA_STATS,
} from '@/data/mockData';

export default function AdminVisaStatisticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Visa Statistics Management
        </h1>
        <p className="text-sm text-slate-500">
          Maintain official government country approval rates separately from
          verified agency success rates.
        </p>
      </div>

      <VisaStatsComparisonCard
        countryStats={MOCK_COUNTRY_VISA_STATS}
        agencyStats={MOCK_AGENCIES[0].visaStatistics ?? []}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Add / Verify Official Country Visa Stat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success('Official visa statistics saved & logged to AuditLog!');
            }}
            className="grid gap-4 sm:grid-cols-4"
          >
            <div>
              <Label>Country</Label>
              <Select>
                {MOCK_COUNTRIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Total Applications</Label>
              <Input type="number" required placeholder="12000" />
            </div>
            <div>
              <Label>Approved Count</Label>
              <Input type="number" required placeholder="10440" />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Save &amp; Verify
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
