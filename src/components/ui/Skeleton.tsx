import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-slate-800/70",
        className
      )}
      aria-hidden="true"
    />
  );
}

export function AnalysisLoadingSkeleton() {
  return (
    <div className="space-y-4" aria-label="Analyzing request" role="status">
      <div className="panel p-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-4/5" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="panel p-4">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="mt-2 h-7 w-12" />
          </div>
        ))}
      </div>

      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="panel p-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="mt-3 h-3.5 w-11/12" />
          <Skeleton className="mt-2 h-8 w-full rounded-md" />
        </div>
      ))}
    </div>
  );
}
