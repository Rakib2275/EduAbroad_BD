import { ShieldCheck, Sparkles, Scale } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#1E3A5F]">About EduAbroad BD</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          EduAbroad BD is built to bring transparency, data-backed eligibility guidance,
          and accountability to overseas higher education consulting in Bangladesh.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <Sparkles className="h-6 w-6 text-[#2E75B6]" />
            <h3 className="mt-3 font-semibold text-slate-900">Explainable AI</h3>
            <p className="mt-2 text-sm text-slate-600">
              Students see why a country or university fits their CGPA, IELTS, and
              budget using clear SHAP feature contributions.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
            <h3 className="mt-3 font-semibold text-slate-900">Verified Agencies</h3>
            <p className="mt-2 text-sm text-slate-600">
              Consultancies must pass admin document verification before appearing in
              public listings or receiving student applications.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <Scale className="h-6 w-6 text-amber-600" />
            <h3 className="mt-3 font-semibold text-slate-900">Honest Visa Stats</h3>
            <p className="mt-2 text-sm text-slate-600">
              Official government visa approval rates are always displayed separately
              from agency-reported verified outcomes.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
