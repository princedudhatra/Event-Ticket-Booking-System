import { useEffect } from 'react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function ConfirmModal({
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  submitting = false,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel, submitting]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className="w-full max-w-md rounded-2xl bg-[var(--surface)] p-7 ring-1 ring-black/10 shadow-[0_24px_60px_-12px_rgba(24,24,27,0.2)] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h2 id="confirm-modal-title" className="text-xl font-normal text-zinc-950">
              {title}
            </h2>
            {description && (
              <p className="text-[15.5px] font-normal leading-relaxed text-zinc-700">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Close confirmation dialog"
            className="btn-tactile rounded-lg p-1.5 text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-50"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.8} />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="btn-tactile min-h-[44px] rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-[15px] font-normal text-zinc-900 hover:bg-zinc-50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="btn-tactile min-h-[44px] rounded-full bg-red-600 px-5 py-2.5 text-[15px] font-normal text-white hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
