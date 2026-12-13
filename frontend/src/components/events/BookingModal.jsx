import { useEffect, useState } from 'react';
import { Add01Icon, Cancel01Icon, Remove01Icon, Ticket01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { getEventImage } from '../../utils/eventImages';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBanner from '../common/StatusBanner';

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function BookingModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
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

  const maxTickets = Math.max(1, event.seatsAvailable);
  const totalPrice = Number(event.ticketPrice || 0) * tickets;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!Number.isInteger(tickets) || tickets < 1 || tickets > event.seatsAvailable) {
      setError(`Please select between 1 and ${event.seatsAvailable} tickets.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event._id, tickets);
    } catch (err) {
      setError(err.message || 'Could not complete booking');
      setSubmitting(false);
    }
  };

  const adjustTickets = (delta) => {
    setTickets((prev) => Math.min(maxTickets, Math.max(1, prev + delta)));
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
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
        className="w-full max-w-md overflow-hidden rounded-2xl bg-[var(--surface)] ring-1 ring-black/10 shadow-[0_24px_60px_-12px_rgba(24,24,27,0.2)]"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={getEventImage(event)}
                alt={event.name}
                width={56}
                height={56}
                className="size-14 shrink-0 rounded-xl object-cover ring-1 ring-black/10"
              />
              <div className="min-w-0 space-y-0.5">
                <h2
                  id="booking-modal-title"
                  className="text-xl font-normal leading-snug text-zinc-950"
                >
                  {event.name}
                </h2>
                <p className="text-sm text-zinc-600">
                  {event.venue} • {formatDateTime(event.dateTime)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="btn-tactile rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.8} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && <StatusBanner type="error" message={error} onClose={() => setError('')} />}

            <div className="space-y-2.5">
              <label htmlFor="ticket-quantity" className="block text-[15px] font-normal text-zinc-950">
                Number of tickets ({event.seatsAvailable} available)
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  onClick={() => adjustTickets(-1)}
                  disabled={tickets <= 1 || submitting}
                  className="btn-tactile flex size-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 disabled:opacity-40"
                >
                  <HugeiconsIcon icon={Remove01Icon} size={16} strokeWidth={2} />
                </button>

                <input
                  id="ticket-quantity"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={tickets}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    const val = parseInt(digits, 10);
                    setTickets(Number.isNaN(val) ? 1 : Math.min(maxTickets, Math.max(1, val)));
                  }}
                  className="h-11 w-24 rounded-xl border border-zinc-200 bg-white text-center text-base font-normal tabular-nums text-zinc-950 focus:border-zinc-900 focus:outline-none"
                />

                <button
                  type="button"
                  aria-label="Increase tickets"
                  onClick={() => adjustTickets(1)}
                  disabled={tickets >= event.seatsAvailable || submitting}
                  className="btn-tactile flex size-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 disabled:opacity-40"
                >
                  <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl bg-zinc-50 p-4 ring-1 ring-zinc-200/80">
              <div className="flex items-center justify-between text-[15px] text-zinc-700">
                <span>Price per ticket</span>
                <span className="font-normal tabular-nums">{formatCurrency(event.ticketPrice)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-zinc-200 pt-2.5 text-base font-normal text-zinc-950">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(totalPrice)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="btn-tactile min-h-[44px] rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-[15px] font-normal text-zinc-900 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-[15px] font-normal text-white hover:bg-zinc-800 disabled:opacity-60"
              >
                <HugeiconsIcon icon={Ticket01Icon} size={16} strokeWidth={1.9} />
                <span>{submitting ? 'Booking...' : 'Confirm Booking'}</span>
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
