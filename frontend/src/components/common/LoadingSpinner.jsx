export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
      <div
        aria-hidden="true"
        className="size-7 animate-spin rounded-full border-2 border-zinc-200 border-t-zinc-900"
      />
      <p className="mt-3 text-sm font-normal">{label}</p>
    </div>
  );
}
