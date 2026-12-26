'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { UniversityCard } from '@/components/universities/UniversityCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { studentService } from '@/services/student.service';

export default function SavedUniversitiesPage() {
  const queryClient = useQueryClient();

  const { data: saved, isLoading } = useQuery({
    queryKey: ['student-saved-universities'],
    queryFn: studentService.listSavedUniversities,
  });

  const removeMutation = useMutation({
    mutationFn: ({ universityId }: { universityId: string; name: string }) =>
      studentService.removeSavedUniversity(universityId),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['student-saved-universities'] });
      toast.success(`Removed ${vars.name} from shortlist`);
    },
    onError: () => toast.error('Failed to remove university'),
  });

  const savedList = saved ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Saved Universities</h1>
        <p className="text-sm text-slate-500">
          Your bookmarked universities for quick comparison and application.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading saved universities..." />
      ) : savedList.length === 0 ? (
        <EmptyState
          title="No saved universities yet"
          description="Browse universities and bookmark the ones you want to apply to."
          actionLabel="Explore Universities"
          actionHref="/universities"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {savedList.map((item) => (
            <div key={item.id} className="space-y-2">
              <UniversityCard university={item.university} />
              <button
                type="button"
                disabled={removeMutation.isPending}
                onClick={() =>
                  removeMutation.mutate({
                    universityId: item.universityId,
                    name: item.university.name,
                  })
                }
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
