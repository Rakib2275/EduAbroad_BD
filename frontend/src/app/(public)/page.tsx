'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Sparkles,
  ShieldCheck,
  Globe,
  FileCheck,
  ArrowRight,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AgencyCard } from '@/components/agencies/AgencyCard';
import { UniversityCard } from '@/components/universities/UniversityCard';
import { CountryFlag } from '@/components/shared/CountryFlag';
import { countryService } from '@/services/country.service';
import { universityService } from '@/services/university.service';
import { agencyService } from '@/services/agency.service';

const FAQS = [
  {
    q: 'How does the AI Eligibility & Country Recommendation work?',
    a: 'Our system combines published university entry thresholds (SSC, HSC, BSc CGPA, IELTS, budget) with ML scoring and SHAP explanations to show where you have the strongest chance.',
  },
  {
    q: 'Are consultancy agencies on EduAbroad BD verified?',
    a: 'Yes. Every agency registers as PENDING and must submit trade licenses and verification documents for Admin review before appearing publicly.',
  },
  {
    q: 'Why are Country Visa Rates and Agency Visa Rates shown separately?',
    a: 'Official government immigration data reflects national trends, while agency rates reflect verified client outcomes with supporting evidence — keeping comparisons honest.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const { data: countries } = useQuery({
    queryKey: ['public-countries'],
    queryFn: countryService.list,
  });

  const { data: uniRes } = useQuery({
    queryKey: ['public-universities-featured'],
    queryFn: () => universityService.list({ limit: 3 }),
  });

  const { data: agencyRes } = useQuery({
    queryKey: ['public-agencies-featured'],
    queryFn: () => agencyService.listApproved({ limit: 3 }),
  });

  const POPULAR_COUNTRY_MATCHERS = [
    ['usa', 'us', 'united states', 'united states of america'],
    ['canada', 'ca', 'can'],
    ['australia', 'au', 'aus'],
    ['japan', 'jp', 'jpn'],
    ['finland', 'fi', 'fin'],
  ];

  const popularCountries = (() => {
    const list = countries ?? [];
    const picked = POPULAR_COUNTRY_MATCHERS.map((aliases) =>
      list.find(
        (c) =>
          aliases.includes(c.name.trim().toLowerCase()) ||
          aliases.includes(c.code.trim().toLowerCase())
      )
    ).filter((c): c is NonNullable<typeof c> => Boolean(c));
    if (picked.length === 5) return picked;
    const pickedIds = new Set(picked.map((c) => c.id));
    return [...picked, ...list.filter((c) => !pickedIds.has(c.id))].slice(0, 5);
  })();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/universities?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EBF3FA] via-white to-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3.5 py-1 text-xs font-semibold text-[#1E3A5F] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#2E75B6]" />
              Built for Bangladeshi Students &amp; Verified Agencies
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#1E3A5F] sm:text-5xl sm:leading-tight">
              Plan Your Study Abroad Journey with Clarity, Not Guesswork
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Check your university eligibility with explainable AI, compare official
              country visa approval rates, and apply through admin-verified Bangladeshi
              consultancies.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search universities, cities, or programs..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <Button type="submit" size="md">
                Explore Universities
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                SSC / HSC / BSc CGPA Matching
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-[#2E75B6]" />
                Admin-Verified Agencies Only
              </span>
              <span className="flex items-center gap-1">
                <FileCheck className="h-4 w-4 text-amber-600" />
                Live Application Tracking
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="text-2xl font-bold text-[#1E3A5F]">
              Popular Study Destinations
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare tuition costs, post-study work rights, and official visa rates.
            </p>
          </div>
          <Link
            href="/destinations"
            className="text-sm font-semibold text-[#2E75B6] hover:text-[#1E3A5F] inline-flex items-center gap-1"
          >
            All Destinations <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {popularCountries.map((country) => (
            <Link key={country.id} href={`/destinations/${country.id}`}>
              <Card className="h-full transition-all hover:border-[#2E75B6]/50 hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <CountryFlag
                      name={country.name}
                      code={country.code}
                      flagUrl={country.flagUrl}
                      size="sm"
                    />
                    {country.postStudyWorkYears && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        {country.postStudyWorkYears}y PSW
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-semibold text-slate-900">{country.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {country._count?.universities ?? 0} Universities
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Universities */}
      <section className="bg-white border-y border-slate-200/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-7">
            <div>
              <h2 className="text-2xl font-bold text-[#1E3A5F]">
                Featured Universities
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore programs with transparent CGPA, IELTS, and tuition details.
              </p>
            </div>
            <Link
              href="/universities"
              className="text-sm font-semibold text-[#2E75B6] hover:text-[#1E3A5F] inline-flex items-center gap-1"
            >
              Browse All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {(uniRes?.data ?? []).map((uni) => (
              <UniversityCard key={uni.id} university={uni} />
            ))}
          </div>
        </div>
      </section>

      {/* Top Verified Agencies */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="text-2xl font-bold text-[#1E3A5F]">
              Verified Consultancy Agencies
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare admin-approved agencies in Bangladesh by ratings, fees, and verified visa stats.
            </p>
          </div>
          <Link
            href="/agencies"
            className="text-sm font-semibold text-[#2E75B6] hover:text-[#1E3A5F] inline-flex items-center gap-1"
          >
            Compare Agencies <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {(agencyRes?.data ?? []).length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-slate-500">
              Approved agencies will appear here once verified by our admin team.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {(agencyRes?.data ?? []).map((agency) => (
              <AgencyCard key={agency.id} agency={agency} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-[#1E3A5F] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-bold sm:text-3xl">How EduAbroad BD Works</h2>
            <p className="mt-2 text-sm text-sky-100">
              Three transparent steps from academic profile to university application.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl bg-white/10 p-6 backdrop-blur-sm">
              <Globe className="h-7 w-7 text-sky-300" />
              <h3 className="mt-4 font-semibold text-lg">1. Check AI Eligibility</h3>
              <p className="mt-2 text-sm text-sky-100/90 leading-relaxed">
                Enter your SSC, HSC, BSc CGPA, IELTS, and annual budget to see matched
                countries and universities with SHAP explanations.
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-6 backdrop-blur-sm">
              <Building2 className="h-7 w-7 text-sky-300" />
              <h3 className="mt-4 font-semibold text-lg">2. Compare Verified Agencies</h3>
              <p className="mt-2 text-sm text-sky-100/90 leading-relaxed">
                Review service fees, verified student reviews, and separate official vs
                agency visa success rates before choosing.
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-6 backdrop-blur-sm">
              <FileCheck className="h-7 w-7 text-sky-300" />
              <h3 className="mt-4 font-semibold text-lg">3. Apply & Track Live</h3>
              <p className="mt-2 text-sm text-sky-100/90 leading-relaxed">
                Submit documents with explicit sharing consent and follow every stage
                from Pending to Accepted in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-[#1E3A5F] mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <Card key={item.q}>
              <CardContent className="p-5">
                <h3 className="font-semibold text-slate-900">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
