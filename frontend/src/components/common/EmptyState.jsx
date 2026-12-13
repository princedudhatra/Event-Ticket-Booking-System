import { Calendar03Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 px-6 py-14 text-center">
      <div className="flex size-13 items-center justify-center rounded-full bg-zinc-100 text-zinc-900">
        <HugeiconsIcon icon={Calendar03Icon} size={24} strokeWidth={1.8} />
      </div>
      <h3 className="mt-4 text-lg font-normal text-zinc-950">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-zinc-600">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
