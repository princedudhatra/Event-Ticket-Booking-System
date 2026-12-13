export default function AdminConsoleSkeleton({ rows = 5 }) {
  return (
    <div aria-label="Loading admin event console" className="animate-pulse space-y-7">
      {/* Header placeholder */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="h-8 w-64 rounded-lg bg-zinc-200" />
          <div className="h-5 w-96 max-w-full rounded-md bg-zinc-100" />
        </div>
        <div className="h-11 w-36 rounded-full bg-zinc-200" />
      </div>

      {/* 5 Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className={`surface-card rounded-2xl p-5 ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
          >
            <div className="h-4 w-24 rounded bg-zinc-100" />
            <div className="mt-2.5 h-8 w-20 rounded-md bg-zinc-200" />
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-4">
          <div className="grid grid-cols-6 gap-4">
            <div className="h-4 w-20 rounded bg-zinc-200" />
            <div className="h-4 w-16 rounded bg-zinc-200" />
            <div className="h-4 w-24 rounded bg-zinc-200" />
            <div className="h-4 w-14 rounded bg-zinc-200" />
            <div className="h-4 w-20 rounded bg-zinc-200" />
            <div className="ml-auto h-4 w-16 rounded bg-zinc-200" />
          </div>
        </div>
        <div className="divide-y divide-zinc-100">
          {Array.from({ length: rows }).map((_, idx) => (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-center gap-3.5">
                <div className="size-13 shrink-0 rounded-xl bg-zinc-200" />
                <div className="space-y-2">
                  <div className="h-5 w-44 rounded bg-zinc-200" />
                  <div className="h-3.5 w-24 rounded bg-zinc-100" />
                </div>
              </div>
              <div className="hidden h-4 w-20 rounded bg-zinc-100 sm:block" />
              <div className="hidden space-y-1.5 md:block">
                <div className="h-4 w-40 rounded bg-zinc-200" />
                <div className="h-3.5 w-28 rounded bg-zinc-100" />
              </div>
              <div className="h-5 w-16 rounded bg-zinc-200" />
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-22 rounded-full bg-zinc-200" />
                <div className="h-10 w-20 rounded-full bg-zinc-100" />
                <div className="h-10 w-22 rounded-full bg-zinc-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
