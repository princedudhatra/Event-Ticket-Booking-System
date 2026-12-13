import { useState } from 'react';
import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  Discount01Icon,
  SparklesIcon,
  Ticket01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

const PROMO_OFFERS = [
  {
    id: 'promo-1',
    title: '20% off Concert & Live Music passes',
    subtitle: 'Minimum ticket purchase $50',
    code: 'WAVE-20-LIVE',
    icon: Ticket01Icon,
    iconBg: 'bg-zinc-900',
  },
  {
    id: 'promo-2',
    title: '15% discount on Tech & AI Summits',
    subtitle: 'Valid for early-bird seat reservations',
    code: 'TECH-15-PASS',
    icon: SparklesIcon,
    iconBg: 'bg-zinc-700',
  },
];

export default function DashboardRightRail({ events }) {
  const [copiedCode, setCopiedCode] = useState('');

  const handleCopy = async (code) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? '' : prev)), 1800);
    } catch {
      setCopiedCode(code);
    }
  };

  const totalSeats = events.reduce((sum, ev) => sum + (Number(ev.seatsAvailable) || 0), 0);
  const availableEvents = events.filter((ev) => ev.seatsAvailable > 0).length;
  const availabilityPct =
    events.length > 0 ? Math.round((availableEvents / events.length) * 100) : 0;

  const concertSeats = events
    .filter((e) => e.category === 'concert')
    .reduce((s, e) => s + (e.seatsAvailable || 0), 0);
  const conferenceSeats = events
    .filter((e) => e.category === 'conference')
    .reduce((s, e) => s + (e.seatsAvailable || 0), 0);
  const sportsSeats = events
    .filter((e) => e.category === 'sports')
    .reduce((s, e) => s + (e.seatsAvailable || 0), 0);
  const otherSeats = Math.max(0, totalSeats - concertSeats - conferenceSeats - sportsSeats);

  const safeTotal = totalSeats || 1;
  const circumference = 2 * Math.PI * 42;

  const segments = [
    { label: 'Concert', value: concertSeats, color: '#18181b' },
    { label: 'Conference', value: conferenceSeats, color: '#52525b' },
    { label: 'Sports', value: sportsSeats, color: '#a1a1aa' },
    { label: 'Theatre & Other', value: otherSeats, color: '#d4d4d8' },
  ].filter((seg) => seg.value > 0);

  let cumulativeOffset = 0;

  return (
    <aside aria-label="Offers and seat availability" className="space-y-6">
      {/* Discount / Promo Card */}
      <div className="dashboard-card rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={Discount01Icon} size={18} strokeWidth={1.8} className="text-zinc-900" />
            <h2 className="text-base font-normal text-zinc-950">Discount</h2>
          </div>
          <span className="text-xs font-normal text-zinc-500">Active promos</span>
        </div>

        <div className="mt-3 rounded-xl bg-zinc-50 px-3 py-2 text-xs font-normal text-zinc-500 ring-1 ring-zinc-200/80">
          Copy a code below to apply at checkout
        </div>

        <div className="mt-3.5 space-y-3">
          {PROMO_OFFERS.map((offer) => {
            const isCopied = copiedCode === offer.code;
            return (
              <div
                key={offer.id}
                className="rounded-xl border border-zinc-200 bg-white p-3.5 transition-colors duration-150 hover:border-zinc-400"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-white ${offer.iconBg}`}
                  >
                    <HugeiconsIcon icon={offer.icon} size={17} strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-normal leading-snug text-zinc-950">
                      {offer.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{offer.subtitle}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-1.5 ring-1 ring-zinc-200/80">
                  <span className="text-xs font-normal tracking-wide text-zinc-900">
                    {offer.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(offer.code)}
                    aria-label={`Copy promo code ${offer.code}`}
                    className="inline-flex items-center gap-1 text-[11px] font-normal text-zinc-800 transition-colors hover:text-zinc-950"
                  >
                    <HugeiconsIcon
                      icon={isCopied ? CheckmarkCircle02Icon : Copy01Icon}
                      size={14}
                      strokeWidth={1.8}
                      className={isCopied ? 'text-zinc-950' : 'text-zinc-600'}
                    />
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seat Availability Donut Chart */}
      <div className="dashboard-card rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-normal text-zinc-950">Seat availability</h2>
          <span className="text-xs font-normal tabular-nums text-zinc-500">
            {totalSeats} open
          </span>
        </div>

        <div className="mt-4 flex justify-center">
          <div className="relative flex size-36 items-center justify-center">
            <svg viewBox="0 0 110 110" className="size-full -rotate-90">
              <circle
                cx="55"
                cy="55"
                r="42"
                fill="none"
                stroke="#f4f4f5"
                strokeWidth="12"
              />
              {totalSeats > 0 &&
                segments.map((seg) => {
                  const segLength = (seg.value / safeTotal) * circumference;
                  const gap = segments.length > 1 ? 3 : 0;
                  const dashArray = `${Math.max(0, segLength - gap)} ${circumference}`;
                  const dashOffset = -cumulativeOffset;
                  cumulativeOffset += segLength;

                  return (
                    <circle
                      key={seg.label}
                      cx="55"
                      cy="55"
                      r="42"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-normal tabular-nums text-zinc-950">
                {availabilityPct}%
              </span>
              <span className="text-[11px] font-normal text-zinc-500">
                Active events
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-zinc-100 pt-4">
          {segments.map((seg) => (
            <div key={seg.label} className="flex items-center gap-1.5 text-xs">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: seg.color }}
              />
              <span className="truncate font-normal text-zinc-600">{seg.label}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
