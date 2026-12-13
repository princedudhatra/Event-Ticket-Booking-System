import { useState } from 'react';
import {
  ArrowDown01Icon,
  FilterIcon,
  RotateLeft01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { EVENT_CATEGORIES } from '../../constants';

const TIME_OPTIONS = [
  { value: '', label: 'Any time' },
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
];

const MAX_PRICE_LIMIT = 500;

function FilterCheckboxRow({ label, count, checked, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[38px] w-full items-center justify-between rounded-lg px-1.5 py-1.5 text-left text-[15px] font-normal transition-colors duration-150 hover:bg-zinc-50"
    >
      <span className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`flex size-4.5 items-center justify-center rounded-[5px] border transition-colors duration-150 ${
            checked
              ? 'border-zinc-500 bg-zinc-700 text-white'
              : 'border-zinc-300 bg-white group-hover:border-zinc-400'
          }`}
        >
          {checked && <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.2} />}
        </span>
        <span
          className={`font-normal transition-colors duration-150 ${
            checked ? 'text-zinc-700' : 'text-zinc-400 group-hover:text-zinc-600'
          }`}
        >
          {label}
        </span>
      </span>
      {count !== undefined && (
        <span
          className={`text-sm font-normal tabular-nums ${
            checked ? 'text-zinc-600' : 'text-zinc-400'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function FilterGroup({ title, defaultOpen = true, children, isLast = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={isLast ? 'pt-4' : 'border-b border-zinc-100 py-4'}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between py-0.5 text-left"
      >
        <span className="text-[15.5px] font-normal text-zinc-800">{title}</span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={16}
          strokeWidth={1.7}
          className={`text-zinc-400 transition-transform duration-150 ease-[var(--ease-out)] ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[var(--ease-out)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="pt-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardSidebarFilters({ events = [], filters, onChange, onReset }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const availableCount = events.filter((e) => (e.seatsAvailable || 0) > 0).length;
  const lowStockCount = events.filter(
    (e) => (e.seatsAvailable || 0) > 0 && e.seatsAvailable <= 10
  ).length;
  const soldOutCount = events.filter((e) => (e.seatsAvailable || 0) <= 0).length;

  const availabilityOptions = [
    { value: '', label: 'All events', count: events.length },
    { value: 'available', label: 'Available', count: availableCount },
    { value: 'low', label: 'Low stock', count: lowStockCount },
    { value: 'soldout', label: 'Sold out', count: soldOutCount },
  ];

  const categoryOptions = [
    { value: '', label: 'All categories', count: events.length },
    ...EVENT_CATEGORIES.map((cat) => ({
      ...cat,
      count: events.filter((e) => e.category === cat.value).length,
    })),
  ];

  const currentMaxPrice = filters.maxPrice === '' ? MAX_PRICE_LIMIT : Number(filters.maxPrice);

  return (
    <aside
      aria-label="Event filters"
      className="surface-card rounded-2xl p-5 lg:sticky lg:top-20"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex items-center gap-2 text-[17px] font-normal text-zinc-900 lg:pointer-events-none"
        >
          <HugeiconsIcon icon={FilterIcon} size={18} strokeWidth={1.7} className="text-zinc-500" />
          <span>Filters</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={15}
            strokeWidth={1.7}
            className={`text-zinc-400 transition-transform duration-150 lg:hidden ${
              mobileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onReset}
          className="btn-tactile inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-normal text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
        >
          <HugeiconsIcon icon={RotateLeft01Icon} size={14} strokeWidth={1.7} />
          <span>Reset</span>
        </button>
      </div>

      {/* Filter Body */}
      <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block`}>
        {/* Availability */}
        <FilterGroup title="Availability">
          <div className="space-y-0.5">
            {availabilityOptions.map((opt) => (
              <FilterCheckboxRow
                key={opt.value || 'all-avail'}
                label={opt.label}
                count={opt.count}
                checked={filters.availability === opt.value}
                onClick={() => onChange({ ...filters, availability: opt.value })}
              />
            ))}
          </div>
        </FilterGroup>

        {/* Price Range Slider */}
        <FilterGroup title="Price Range">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[15px] font-normal tabular-nums text-zinc-600">
              <span>$0</span>
              <span className="font-normal text-zinc-800">Up to ${currentMaxPrice}</span>
            </div>
            <label htmlFor="sidebar-price-slider" className="sr-only">
              Maximum ticket price
            </label>
            <input
              id="sidebar-price-slider"
              type="range"
              min="0"
              max={MAX_PRICE_LIMIT}
              step="5"
              value={currentMaxPrice}
              onChange={(e) => {
                const val = Number(e.target.value);
                onChange({
                  ...filters,
                  minPrice: '',
                  maxPrice: val >= MAX_PRICE_LIMIT ? '' : String(val),
                });
              }}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-700"
            />
          </div>
        </FilterGroup>

        {/* Category */}
        <FilterGroup title="Category">
          <div className="space-y-0.5">
            {categoryOptions.map((opt) => (
              <FilterCheckboxRow
                key={opt.value || 'all-cat'}
                label={opt.label}
                count={opt.count}
                checked={filters.category === opt.value}
                onClick={() => onChange({ ...filters, category: opt.value })}
              />
            ))}
          </div>
        </FilterGroup>

        {/* Start Time */}
        <FilterGroup title="Start Time" isLast>
          <div className="space-y-0.5">
            {TIME_OPTIONS.map((opt) => (
              <FilterCheckboxRow
                key={opt.value || 'all-time'}
                label={opt.label}
                checked={filters.timeOfDay === opt.value}
                onClick={() => onChange({ ...filters, timeOfDay: opt.value })}
              />
            ))}
          </div>
        </FilterGroup>
      </div>
    </aside>
  );
}
