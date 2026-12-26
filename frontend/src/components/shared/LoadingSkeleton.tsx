import { cn } from '@/lib/utils';

export function LoadingSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-24 w-full animate-pulse rounded-xl border border-slate-200/60 bg-slate-100/80"
        />
      ))}
    </div>
  );
}
