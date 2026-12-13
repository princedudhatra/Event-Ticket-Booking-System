import {
  Calendar03Icon,
  Location01Icon,
  Search01Icon,
  Tag01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { EVENT_CATEGORIES } from '../../constants';
import CustomSelect from '../common/CustomSelect';

const CATEGORY_OPTIONS = [{ value: '', label: 'All categories' }, ...EVENT_CATEGORIES];

const DATE_OPTIONS = [
  { value: '', label: 'Any date' },
  { value: '7d', label: 'Next 7 days' },
  { value: '30d', label: 'Next 30 days' },
];

export default function EventFilters({ filters, onChange }) {
  const handleField = (field) => (value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <section aria-label="Search events" className="relative z-30 mb-8">
      {/* Black-and-White Hero Banner for crisp text legibility */}
      <div className="relative h-80 overflow-hidden rounded-3xl bg-zinc-900 ring-1 ring-black/10 sm:h-84 lg:h-[380px]">
        <img
          src="/images/hero-bg.jpg"
          alt=""
          aria-hidden="true"
          width={1344}
          height={756}
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-center grayscale"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/60"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5 pb-14 text-center sm:pb-16">
          <h1 className="max-w-3xl text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
            Find Your Next Live Event
          </h1>
          <p className="mt-3 max-w-xl text-[15.5px] font-normal leading-relaxed text-zinc-200 sm:text-lg">
            Discover concerts, tech summits, stadium finals, and theatre shows at verified box-office prices.
          </p>
        </div>
      </div>

      {/* Overlapping Search & Dropdown Bar */}
      <div className="relative z-40 mx-auto -mt-10 w-[94%] rounded-2xl bg-white p-3.5 ring-1 ring-black/10 shadow-[0_14px_32px_-10px_rgba(24,24,27,0.14),0_2px_6px_-1px_rgba(24,24,27,0.05)] sm:-mt-11 sm:w-[92%] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)]">
          {/* Event Search */}
          <div className="relative">
            <HugeiconsIcon
              icon={Search01Icon}
              size={17}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              id="filter-query"
              type="text"
              aria-label="Search events"
              value={filters.query}
              onChange={(e) => handleField('query')(e.target.value)}
              placeholder="Search artists, summits..."
              className="min-h-[46px] w-full rounded-full bg-white py-2.5 pr-4 pl-11 text-[15px] font-normal text-zinc-900 ring-1 ring-zinc-200 placeholder:text-zinc-400 transition-[box-shadow] duration-150 focus:ring-zinc-400 focus:outline-none"
            />
          </div>

          {/* Venue Search */}
          <div className="relative">
            <HugeiconsIcon
              icon={Location01Icon}
              size={17}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              id="filter-venue"
              type="text"
              aria-label="Venue or city"
              value={filters.venue || ''}
              onChange={(e) => handleField('venue')(e.target.value)}
              placeholder="Venue or city..."
              className="min-h-[46px] w-full rounded-full bg-white py-2.5 pr-4 pl-11 text-[15px] font-normal text-zinc-900 ring-1 ring-zinc-200 placeholder:text-zinc-400 transition-[box-shadow] duration-150 focus:ring-zinc-400 focus:outline-none"
            />
          </div>

          {/* Date Window Dropdown */}
          <div>
            <CustomSelect
              id="filter-date"
              ariaLabel="Date window"
              roundedFull
              value={filters.dateRange}
              onChange={handleField('dateRange')}
              options={DATE_OPTIONS}
              icon={Calendar03Icon}
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <CustomSelect
              id="filter-category"
              ariaLabel="Event category"
              roundedFull
              value={filters.category}
              onChange={handleField('category')}
              options={CATEGORY_OPTIONS}
              icon={Tag01Icon}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
