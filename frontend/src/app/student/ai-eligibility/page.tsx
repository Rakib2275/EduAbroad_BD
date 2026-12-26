'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Scale, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RecommendedCountryCard } from '@/components/ai/RecommendedCountryCard';
import { ShapContributionChart } from '@/components/ai/ShapContributionChart';
import { GroundedExplanationBox } from '@/components/ai/GroundedExplanationBox';
import { VisaStatsComparisonCard } from '@/components/agencies/VisaStatsComparisonCard';
import {
  MOCK_AI_RECOMMENDATION,
  MOCK_COUNTRY_VISA_STATS,
} from '@/data/mockData';

export default function AIEligibilityPage() {
  const [cgpa, setCgpa] = useState('3.45');
  const [ielts, setIelts] = useState('6.5');
  const [budget, setBudget] = useState('22000');
  const [degree, setDegree] = useState('MASTER');
  const [subject, setSubject] = useState('Computer Science & Data');
  const [hasRun, setHasRun] = useState(true);

  const handleRunCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setHasRun(true);
    toast.success('AI Eligibility & Country Recommendation updated!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          AI Eligibility &amp; Country Recommendation
        </h1>
        <p className="text-sm text-slate-500">
          Auto-filled from your academic profile. Adjust any value below to test
          scenarios.
        </p>
      </div>

      {/* Input Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Academic &amp; Budget Inputs</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRunCheck} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <Label>BSc CGPA (out of 4.0)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                />
              </div>
              <div>
                <Label>IELTS Overall</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={ielts}
                  onChange={(e) => setIelts(e.target.value)}
                />
              </div>
              <div>
                <Label>Annual Budget (USD)</Label>
                <Input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </div>
              <div>
                <Label>Target Degree</Label>
                <Select value={degree} onChange={(e) => setDegree(e.target.value)}>
                  <option value="BACHELOR">Bachelor</option>
                  <option value="MASTER">Master</option>
                  <option value="PHD">PhD</option>
                </Select>
              </div>
              <div>
                <Label>Preferred Subject</Label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit">
                <Sparkles className="h-4 w-4" />
                Check Eligibility &amp; Recommend Countries
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  toast.info('Side-by-side comparison generated for top 2 matches!')
                }
              >
                <Scale className="h-4 w-4" />
                Compare Selected Universities
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {hasRun && (
        <>
          <GroundedExplanationBox summary={MOCK_AI_RECOMMENDATION.summary} />

          <div>
            <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
              Top Recommended Countries &amp; Programs
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {MOCK_AI_RECOMMENDATION.items.map((item, idx) => (
                <div key={item.id} className="space-y-2">
                  <RecommendedCountryCard item={item} rank={idx + 1} />
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      toast.success(`Bookmarked ${item.universityName}!`)
                    }
                  >
                    <Bookmark className="h-3.5 w-3.5" /> Save University
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <ShapContributionChart
            shapData={MOCK_AI_RECOMMENDATION.items[0].shapExplanations}
          />

          <div>
            <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
              Official Visa Approval Rates for Recommended Destinations
            </h2>
            <VisaStatsComparisonCard
              countryStats={MOCK_COUNTRY_VISA_STATS}
              agencyStats={[]}
            />
          </div>
        </>
      )}
    </div>
  );
}
