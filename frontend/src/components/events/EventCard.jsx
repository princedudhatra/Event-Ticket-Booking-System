import { useState } from 'react';
import {
  ArrowDown01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Location01Icon,
  Ticket01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { getEventExpandedDetails, getEventImage } from '../../utils/eventImages';
import { formatCurrency, isEventPast } from '../../utils/formatters';

function getTimeLabel(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function getDateLabel(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export default function EventCard({ event, onBook }) {
  const [expanded, setExpanded] = useState(false);

  const soldOut = event.seatsAvailable <= 0;
  const past = isEventPast(event.dateTime);
  const disabled = soldOut || past;

  const buttonLabel = past ? 'Event Started' : soldOut ? 'Sold Out' : 'Book Ticket';
  const imageSrc = getEventImage(event);
  const details = getEventExpandedDetails(event);
  const description =
    event.description ||
    `Experience ${event.name} live at ${event.venue}. Join fellow attendees for an immersive ${details.categoryLabel.toLowerCase()} featuring curated staging, full venue amenities, and seamless digital ticket entry starting 60 minutes before showtime.`;

  const seatBadge = past ? (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[14px] font-normal text-zinc-500 ring-1 ring-zinc-300">
      Event Ended
    </span>
  ) : soldOut ? (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[14px] font-normal text-red-600 ring-1 ring-red-500">
      Sold Out
    </span>
  ) : event.seatsAvailable <= 10 ? (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[14px] font-normal text-red-600 ring-1 ring-red-500">
      Only {event.seatsAvailable} seats left
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full px-3 py-0.5 text-[14px] font-normal text-green-700 ring-1 ring-green-500">
      {event.seatsAvailable} seats available
    </span>
  );

  const handleCardKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setExpanded((prev) => !prev);
    }
  };

  return (
    <article
      onClick={() => setExpanded((prev) => !prev)}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      aria-expanded={expanded}
      className={`surface-card card-hover-lift cursor-pointer rounded-2xl p-4 focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 sm:p-5 ${
        disabled ? 'bg-zinc-50/90 opacity-90' : ''
      }`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* 1. Colored Event Photo + Normal-Weight Title & Summary */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start lg:w-[49%]">
          <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-black/8 sm:h-36 sm:w-44 md:w-48">
            <img
              src={imageSrc}
              alt={event.name}
              width={192}
              height={144}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-normal leading-snug tracking-[-0.015em] text-zinc-950 sm:text-[23px]">
              {event.name}
            </h3>

            <p className="mt-2 line-clamp-4 text-[16.5px] font-normal leading-relaxed text-zinc-600 sm:text-[17px]">
              {description}
            </p>
          </div>
        </div>

        {/* 2. Schedule, Venue & Seat Ring Pill */}
        <div className="flex flex-1 flex-col gap-2.5 border-t border-zinc-100 pt-4 text-[15px] font-normal text-zinc-700 lg:border-t-0 lg:border-l lg:px-6 lg:pt-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[16.5px] font-normal text-zinc-900 tabular-nums">
              <HugeiconsIcon icon={Clock01Icon} size={17} strokeWidth={1.7} className="text-zinc-500" />
              <span>{getTimeLabel(event.dateTime)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-normal text-zinc-600">
              <HugeiconsIcon
                icon={Calendar03Icon}
                size={17}
                strokeWidth={1.7}
                className="text-zinc-500"
              />
              <span>{getDateLabel(event.dateTime)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-normal text-zinc-700">
            <HugeiconsIcon
              icon={Location01Icon}
              size={17}
              strokeWidth={1.7}
              className="shrink-0 text-zinc-500"
            />
            <span className="truncate">{event.venue}</span>
          </div>

          <div className="pt-0.5">{seatBadge}</div>
        </div>

        {/* 3. Price & Tactile Booking Action */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-zinc-100 pt-4 lg:w-44 lg:flex-col lg:items-end lg:justify-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="text-left lg:text-right">
            <span
              className={`block text-2xl font-normal tracking-tight tabular-nums sm:text-[26px] ${
                disabled ? 'text-zinc-400 line-through' : 'text-zinc-950'
              }`}
            >
              {formatCurrency(event.ticketPrice)}
            </span>
            <span className="block text-sm font-normal text-zinc-500">Per person</span>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onBook(event);
            }}
            className={`btn-tactile inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-normal ${
              disabled
                ? 'border border-zinc-200 bg-zinc-100 text-zinc-400'
                : 'bg-zinc-900 text-white shadow-xs hover:bg-zinc-800'
            }`}
          >
            <HugeiconsIcon icon={Ticket01Icon} size={17} strokeWidth={1.7} />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>

      {/* Expanded Details: Distinct Highlights, Doors & Entry Info (no duplicate summary) */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-5 grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 text-[15px] font-normal text-zinc-700 md:grid-cols-3">
            {/* Highlights */}
            <div className="space-y-2 md:col-span-2">
              <p className="text-sm font-normal text-zinc-500">Event Highlights</p>
              <ul className="space-y-2">
                {details.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[15.5px] text-zinc-700">
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      size={17}
                      strokeWidth={1.7}
                      className="mt-0.5 shrink-0 text-zinc-500"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Entry & Policy */}
            <div className="flex flex-col justify-between gap-3 rounded-xl bg-zinc-50/80 p-4 ring-1 ring-zinc-200/70">
              <div className="space-y-1.5 text-[14.5px] text-zinc-700">
                <p className="text-sm font-normal text-zinc-500">Schedule &amp; Policy</p>
                <p>{details.doorsLabel}</p>
                <p>{details.entryNote}</p>
                <p className="text-zinc-500">{details.policyNote}</p>
              </div>
              <div className="flex items-center justify-end pt-1">
                <span className="inline-flex items-center gap-1 text-sm font-normal text-zinc-500">
                  <span>Collapse details</span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={15}
                    strokeWidth={1.7}
                    className="rotate-180"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
