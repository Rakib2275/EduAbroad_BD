'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { UniversityCard } from '@/components/universities/UniversityCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { MOCK_UNIVERSITIES } from '@/data/mockData';

export default function SavedUniversitiesPage() {
  const [saved, setSaved] = useState(MOCK_UNIVERSITIES);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Saved Universities</h1>
        <p className="text-sm text-slate-500">
          Your bookmarked universities for quick comparison and application.
        </p>
      </div>

      {saved.length === 0 ? (
        <EmptyState
          title="No saved universities yet"
          description="Browse universities and bookmark the ones you want to apply to."
          actionLabel="Explore Universities"
          actionHref="/universities"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {saved.map((uni) => (
            <div key={uni.id} className="space-y-2">
              <UniversityCard university={uni} />
              <button
                type="button"
                onClick={() => {
                  setSaved((s) => s.filter((x) => x.id !== uni.id));
                  toast.success(`Removed ${uni.name} from shortlist`);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove from saved
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
