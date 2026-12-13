export default function EventCardSkeleton({ count = 4 }) {
  return (
    <div aria-label="Loading events" className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="surface-card animate-pulse rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start lg:w-[49%]">
              <div className="h-44 w-full shrink-0 rounded-xl bg-zinc-200 sm:h-36 sm:w-44 md:w-48" />
              <div className="min-w-0 flex-1 space-y-2.5 pt-1">
                <div className="h-6 w-3/4 rounded-md bg-zinc-200" />
                <div className="h-4 w-full rounded-md bg-zinc-100" />
                <div className="h-4 w-5/6 rounded-md bg-zinc-100" />
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-2.5 border-t border-zinc-100 pt-4 lg:border-t-0 lg:border-l lg:px-6 lg:pt-0">
              <div className="h-5 w-44 rounded-md bg-zinc-200" />
              <div className="h-5 w-52 rounded-md bg-zinc-100" />
              <div className="h-6 w-36 rounded-full bg-zinc-100" />
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-zinc-100 pt-4 lg:w-44 lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <div className="space-y-1.5 lg:text-right">
                <div className="h-7 w-24 rounded-md bg-zinc-200" />
                <div className="h-4 w-16 rounded-md bg-zinc-100 lg:ml-auto" />
              </div>
              <div className="h-11 w-32 rounded-full bg-zinc-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
