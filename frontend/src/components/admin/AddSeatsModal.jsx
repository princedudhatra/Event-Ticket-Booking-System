import { useEffect, useState } from 'react';
import { AddCircleIcon, Cancel01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import StatusBanner from '../common/StatusBanner';

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function AddSeatsModal({ event, onClose, onAddSeats }) {
  const [seats, setSeats] = useState(10);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!event) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose, submitting]);

  if (!event) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const parsed = Number(seats);

    if (!Number.isInteger(parsed) || parsed < 1) {
      setError('Seats must be a whole number of at least 1.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddSeats(event._id, parsed);
    } catch (err) {
      setError(err.message || 'Failed to add seats');
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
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
          <div>
            <h2 id="add-seats-title" className="text-xl font-normal text-zinc-950">
              Add Seats
            </h2>
            <p className="mt-1 text-[15px] font-normal text-zinc-700">
              {event.name} ({event.seatsAvailable} current seats)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats modal"
            className="btn-tactile rounded-lg p-1.5 text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.8} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && <StatusBanner type="error" message={error} onClose={() => setError('')} />}

          <div>
            <label htmlFor="seats-count" className="block text-[15px] font-normal text-zinc-900">
              Seats to add
            </label>
            <input
              id="seats-count"
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] font-normal tabular-nums text-zinc-950 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-tactile min-h-[44px] rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-[15px] font-normal text-zinc-900 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-[15px] font-normal text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              <HugeiconsIcon icon={AddCircleIcon} size={17} strokeWidth={1.8} />
              <span>{submitting ? 'Adding...' : 'Add Seats'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
