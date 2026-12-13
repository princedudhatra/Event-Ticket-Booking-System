import {
  Calendar03Icon,
  CancelCircleIcon,
  Location01Icon,
  Ticket01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { BOOKING_STATUS } from '../../constants';
import { getEventImage } from '../../utils/eventImages';
import { formatCurrency, formatDateTime, isEventPast } from '../../utils/formatters';

export default function BookingCard({ booking, onCancel, cancellingId }) {
  const event = booking.event;
  const isConfirmed = booking.status === BOOKING_STATUS.CONFIRMED;
  const eventStarted = !event || isEventPast(event.dateTime);
  const canCancel = isConfirmed && !eventStarted;
  const isCancelling = cancellingId === booking._id;

  const imageSrc = getEventImage(event);

  const statusBadge = !isConfirmed ? (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[13.5px] font-normal capitalize text-red-600 ring-1 ring-red-500">
      {booking.status}
    </span>
  ) : eventStarted ? (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[13.5px] font-normal text-zinc-500 ring-1 ring-zinc-300">
      Completed
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[13.5px] font-normal capitalize text-green-700 ring-1 ring-green-500">
      {booking.status}
    </span>
  );

  return (
    <article
      className={`surface-card card-hover-lift relative flex flex-col overflow-hidden rounded-2xl transition-opacity duration-150 sm:flex-row sm:items-stretch ${
        !isConfirmed ? 'bg-zinc-50/80 opacity-85' : ''
      }`}
    >
      {/* Colored Event Photo + Main Pass Details */}
      <div className="flex flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-black/8 sm:h-32 sm:w-40">
          <img
            src={imageSrc}
            alt={event?.name || 'Event pass'}
            width={160}
            height={128}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover ${!isConfirmed ? 'saturate-50' : ''}`}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div>{statusBadge}</div>

          <h3 className="text-xl font-normal leading-snug tracking-[-0.015em] text-zinc-950 sm:text-[22px]">
            {event?.name || 'Event no longer available'}
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15.5px] font-normal text-zinc-700">
            {event?.venue && (
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={Location01Icon}
                  size={17}
                  strokeWidth={1.7}
                  className="shrink-0 text-zinc-500"
                />
                <span>{event.venue}</span>
              </span>
            )}
            {event?.dateTime && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  size={17}
                  strokeWidth={1.7}
                  className="shrink-0 text-zinc-500"
                />
                <span>{formatDateTime(event.dateTime)}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 tabular-nums text-zinc-800">
              <HugeiconsIcon
                icon={Ticket01Icon}
                size={17}
                strokeWidth={1.7}
                className="shrink-0 text-zinc-500"
              />
              <span>
                {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
              </span>
            </span>
          </div>

          <p className="text-[14.5px] font-normal tabular-nums text-zinc-500">
            Booked {formatDateTime(booking.bookedAt)}
          </p>
        </div>
      </div>

      {/* Clean Perforated Stub Divider */}
      <div
        aria-hidden="true"
        className="mx-4 border-t border-dashed border-zinc-200 sm:mx-0 sm:my-4 sm:border-t-0 sm:border-l"
      />

      {/* Right Tear-Off Ticket Stub */}
      <div className="flex items-center justify-between gap-4 bg-zinc-50/70 px-5 py-4 sm:min-w-[215px] sm:flex-col sm:items-end sm:justify-center sm:px-6 sm:py-5">
        <div className="text-left sm:text-right">
          <span className="block text-sm font-normal text-zinc-500">Total paid</span>
          <span className="mt-0.5 block text-2xl font-normal tracking-tight tabular-nums text-zinc-950">
            {formatCurrency(booking.totalPrice)}
          </span>
        </div>

        {canCancel ? (
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => onCancel(booking._id)}
            className="btn-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14.5px] font-normal text-zinc-800 ring-1 ring-zinc-200 hover:bg-red-50 hover:text-red-700 hover:ring-red-300 disabled:opacity-50"
          >
            <HugeiconsIcon icon={CancelCircleIcon} size={16} strokeWidth={1.7} />
            <span>{isCancelling ? 'Cancelling...' : 'Cancel Booking'}</span>
          </button>
        ) : (
          <span className="inline-flex items-center rounded-full px-3 py-1 text-sm font-normal text-zinc-500 ring-1 ring-zinc-200">
            {isConfirmed ? 'Event already started' : 'Cancelled'}
          </span>
        )}
      </div>
    </article>
  );
}
