import { Sparkles, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function GroundedExplanationBox({ summary }: { summary?: string | null }) {
  return (
    <Card className="border-sky-200 bg-gradient-to-br from-sky-50/70 to-white">
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-[#1E3A5F]">
              AI Grounded Assessment Summary
            </h4>
            <p className="text-sm leading-relaxed text-slate-700">
              {summary ||
                'Your eligibility profile has been evaluated against published university admission thresholds and budget constraints.'}
            </p>
            <div className="flex items-start gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Preliminary assessment based on published criteria and ML estimates — final
                admission and visa decisions are made by the respective university and embassy.
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
