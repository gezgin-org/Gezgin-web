export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-sm border border-ivory-300/80 bg-ivory-200/60 p-4 animate-pulse">
      <div className="aspect-[4/5] w-full rounded-sm bg-ivory-300/80" />
      <div className="mt-4 space-y-2.5">
        <div className="h-5 w-1/2 rounded bg-ivory-300" />
        <div className="h-4 w-3/4 rounded bg-ivory-300/70" />
        <div className="mt-4 flex items-center justify-between">
          <div className="h-4 w-16 rounded bg-ivory-300" />
          <div className="h-8 w-24 rounded bg-ivory-300" />
        </div>
      </div>
    </div>
  );
}

export function AdminTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-14 w-full animate-pulse rounded-sm bg-white/5"
        />
      ))}
    </div>
  );
}
