import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ELIGIBLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  UNDER_REVIEW: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  POTENTIALLY_ELIGIBLE: 'bg-amber-50 text-amber-700 border-amber-200',
  UNVERIFIED: 'bg-slate-100 text-slate-600 border-slate-200',

  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  SUSPENDED: 'bg-rose-50 text-rose-700 border-rose-200',
  HIDDEN: 'bg-rose-50 text-rose-700 border-rose-200',
  FLAGGED: 'bg-orange-50 text-orange-700 border-orange-200',
  WITHDRAWN: 'bg-slate-100 text-slate-500 border-slate-200',
  NOT_ELIGIBLE: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = status.toUpperCase().replace(/\s+/g, '_');
  const style =
    STATUS_STYLES[normalized] ?? 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
        style,
        className
      )}
    >
      {status.replace(/_/g, ' ').toLowerCase()}
    </span>
  );
}
