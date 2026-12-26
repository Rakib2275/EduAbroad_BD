'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { aiService } from '@/services/ai.service';
import { studentService } from '@/services/student.service';
import { visaService } from '@/services/visa.service';
import { AIRecommendation, DegreeLevel } from '@/types';

export default function AIEligibilityPage() {
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
  });

  const { data: history } = useQuery({
    queryKey: ['ai-recommendations'],
    queryFn: aiService.listHistory,
  });

  const { data: countryStats } = useQuery({
    queryKey: ['public-country-visa-stats'],
    queryFn: visaService.listCountryStats,
  });

  const [cgpa, setCgpa] = useState('3.45');
  const [ielts, setIelts] = useState('6.5');
  const [budget, setBudget] = useState('22000');
  const [degree, setDegree] = useState<DegreeLevel>('MASTER');
  const [subject, setSubject] = useState('Computer Science & Data');
  const [result, setResult] = useState<AIRecommendation | null>(null);

  useEffect(() => {
    if (profile) {
      if (profile.maxAnnualBudgetUsd) {
        setBudget(String(profile.maxAnnualBudgetUsd));
      }
      if (profile.preferredDegree) {
        setDegree(profile.preferredDegree);
      }
      if (profile.ieltsOverall) {
        setIelts(String(profile.ieltsOverall));
      }
      if (profile.preferences?.[0]?.preferredSubjects?.length) {
        setSubject(profile.preferences[0].preferredSubjects.join(', '));
      }
      if (profile.academicRecords?.length) {
        const latest = profile.academicRecords[0];
        if (latest.gpaOrCgpa) setCgpa(String(latest.gpaOrCgpa));
      }
    }
  }, [profile]);

  const activeRecommendation = result ?? history?.[0] ?? null;

  const checkMutation = useMutation({
    mutationFn: () =>
      aiService.checkEligibility({
        targetDegree: degree,
        preferredSubjects: subject
          ? subject.split(',').map((s) => s.trim()).filter(Boolean)
          : undefined,
        maxAnnualBudgetUsd: budget ? Number(budget) : undefined,
      }),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['ai-recommendations'] });
      toast.success('AI Eligibility & Country Recommendation updated!');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to run AI eligibility check';
      toast.error(msg);
    },
  });

  const compareMutation = useMutation({
    mutationFn: (universityIds: string[]) =>
      aiService.compareUniversities({ universityIds }),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['ai-recommendations'] });
      toast.success('Side-by-side comparison generated!');
    },
    onError: () => toast.error('Failed to compare universities'),
  });

  const saveUniMutation = useMutation({
    mutationFn: ({ id }: { id: string; name?: string }) =>
      studentService.saveUniversity(id),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['student-saved-universities'] });
      toast.success(`Bookmarked ${vars.name ?? 'university'}!`);
    },
    onError: () => toast.error('Failed to bookmark university'),
  });

  const handleRunCheck = (e: React.FormEvent) => {
    e.preventDefault();
    checkMutation.mutate();
  };

  const handleCompare = () => {
    const ids = (activeRecommendation?.items ?? [])
      .map((i) => i.universityId)
      .filter((id): id is string => Boolean(id))
      .slice(0, 3);

    if (ids.length < 2) {
      toast.info('Run an eligibility check with at least 2 matched universities first.');
      return;
    }
    compareMutation.mutate(ids);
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
                <Label>Preferred Subject</Label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={checkMutation.isPending}>
                <Sparkles className="h-4 w-4" />
                {checkMutation.isPending
                  ? 'Analyzing...'
                  : 'Check Eligibility & Recommend Countries'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={compareMutation.isPending}
                onClick={handleCompare}
              >
                <Scale className="h-4 w-4" />
                {compareMutation.isPending
                  ? 'Comparing...'
                  : 'Compare Selected Universities'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {checkMutation.isPending && (
        <LoadingSpinner label="Running AI eligibility analysis..." />
      )}

      {activeRecommendation && (
        <>
          <GroundedExplanationBox summary={activeRecommendation.summary} />

          <div>
            <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
              Top Recommended Countries &amp; Programs
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {activeRecommendation.items.map((item, idx) => (
                <div key={item.id} className="space-y-2">
                  <RecommendedCountryCard item={item} rank={idx + 1} />
                  {item.universityId && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      disabled={saveUniMutation.isPending}
                      onClick={() =>
                        saveUniMutation.mutate({
                          id: item.universityId!,
                          name: item.universityName ?? undefined,
                        })
                      }
                    >
                      <Bookmark className="h-3.5 w-3.5" /> Save University
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {activeRecommendation.items[0]?.shapExplanations && (
            <ShapContributionChart
              shapData={activeRecommendation.items[0].shapExplanations}
            />
          )}

          <div>
            <h2 className="mb-4 text-lg font-bold text-[#1E3A5F]">
              Official Visa Approval Rates for Recommended Destinations
            </h2>
            <VisaStatsComparisonCard
              countryStats={countryStats ?? []}
              agencyStats={[]}
            />
          </div>
        </>
      )}
    </div>
  );
}
