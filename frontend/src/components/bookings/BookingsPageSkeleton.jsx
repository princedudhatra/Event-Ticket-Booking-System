export default function BookingsPageSkeleton({ count = 3, includeHeader = false }) {
  return (
    <div aria-label="Loading your bookings" className="animate-pulse space-y-6">
      {includeHeader && (
        <>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="h-8 w-44 rounded-lg bg-zinc-200" />
              <div className="h-5 w-96 max-w-full rounded-md bg-zinc-100" />
            </div>
            <div className="h-11 w-36 rounded-full bg-zinc-200" />
          </div>

          <div className="surface-card flex flex-col justify-between gap-3.5 rounded-2xl p-3.5 lg:flex-row lg:items-center lg:px-4">
            <div className="h-11 w-72 max-w-full rounded-full bg-zinc-100" />
            <div className="flex flex-1 flex-col gap-3 sm:flex-row lg:max-w-xl lg:justify-end">
              <div className="h-11 flex-1 rounded-full bg-zinc-100 sm:max-w-xs" />
              <div className="h-11 w-full rounded-full bg-zinc-100 sm:w-52" />
            </div>
          </div>
        </>
      )}

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="w-full min-w-0 flex-1 space-y-4">
          {Array.from({ length: count }).map((_, idx) => (
            <div
              key={idx}
              className="surface-card flex flex-col overflow-hidden rounded-2xl sm:flex-row"
            >
              <div className="flex flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="h-40 w-full shrink-0 rounded-xl bg-zinc-200 sm:h-32 sm:w-40" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 w-24 rounded-full bg-zinc-200" />
                  <div className="h-6 w-2/3 rounded-md bg-zinc-200" />
                  <div className="h-4 w-3/4 rounded-md bg-zinc-100" />
                  <div className="h-4 w-44 rounded-md bg-zinc-100" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 bg-zinc-50/70 px-5 py-4 sm:min-w-[215px] sm:flex-col sm:items-end sm:justify-center sm:px-6">
                <div className="space-y-1.5 sm:text-right">
                  <div className="h-4 w-16 rounded bg-zinc-200 sm:ml-auto" />
                  <div className="h-7 w-24 rounded bg-zinc-200" />
                </div>
                <div className="h-10 w-32 rounded-full bg-zinc-200" />
              </div>
            </div>
          ))}
        </div>

        <div className="surface-card w-full shrink-0 space-y-5 rounded-2xl p-6 lg:w-84 xl:w-92">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5">
            <div className="h-5 w-36 rounded bg-zinc-200" />
            <div className="h-4 w-14 rounded bg-zinc-100" />
          </div>
          <div className="mx-auto size-[148px] rounded-full border-[14px] border-zinc-200" />
          <div className="space-y-2.5 border-t border-zinc-100 pt-4">
            <div className="h-4 w-full rounded bg-zinc-100" />
            <div className="h-4 w-full rounded bg-zinc-100" />
            <div className="h-4 w-full rounded bg-zinc-100" />
          </div>
        </div>
      </div>
    </div>
  );
}
