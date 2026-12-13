import {
  AlertCircleIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

export default function StatusBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const isError = type === 'error';
  const isSuccess = type === 'success';

  const containerStyle = isError
    ? 'bg-rose-950 text-white ring-rose-900'
    : isSuccess
      ? 'bg-emerald-50 text-emerald-950 ring-emerald-200'
      : 'bg-zinc-50 text-zinc-900 ring-zinc-200';

  const iconColor = isError
    ? 'text-rose-200'
    : isSuccess
      ? 'text-emerald-700'
      : 'text-zinc-700';

  const icon = isError
    ? AlertCircleIcon
    : isSuccess
      ? CheckmarkCircle02Icon
      : InformationCircleIcon;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-2xl px-4 py-3.5 text-[15px] font-normal ring-1 transition-colors duration-150 ${containerStyle}`}
    >
      <div className="flex items-center gap-2.5">
        <HugeiconsIcon icon={icon} size={19} strokeWidth={1.9} className={`shrink-0 ${iconColor}`} />
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="btn-tactile rounded-lg p-1 opacity-75 transition-opacity duration-150 hover:opacity-100"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.9} />
        </button>
      )}
    </div>
  );
}
