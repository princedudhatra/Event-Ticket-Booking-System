import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search01Icon, Ticket02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/bookingsApi';
import BookingCard from '../components/bookings/BookingCard';
import BookingsPageSkeleton from '../components/bookings/BookingsPageSkeleton';
import ConfirmModal from '../components/common/ConfirmModal';
import CustomSelect from '../components/common/CustomSelect';
import EmptyState from '../components/common/EmptyState';
import StatusBanner from '../components/common/StatusBanner';
import TabGroup from '../components/common/TabGroup';
import { BOOKING_STATUS, ROUTES } from '../constants';
import { getCategoryLabel } from '../utils/eventImages';
import { extractApiError, formatCurrency, isEventPast } from '../utils/formatters';

const SORT_OPTIONS = [
  { value: 'booked-desc', label: 'Recently booked' },
  { value: 'event-asc', label: 'Soonest event' },
  { value: 'price-desc', label: 'Highest total paid' },
];

const CATEGORY_RING_COLORS = {
  concert: '#f59e0b',
  conference: '#3b82f6',
  sports: '#10b981',
  theatre: '#f43f5e',
  other: '#fb923c',
};

function SpendingDonutChart({ segments, totalAmount }) {
  const size = 148;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const computedSegments = useMemo(() => {
    const validTotal = segments.reduce((acc, s) => acc + s.amount, 0);
    if (validTotal <= 0) return [];
    let accumulated = 0;
    return segments.map((seg) => {
      const length = (seg.amount / validTotal) * circumference;
      const offset = accumulated;
      accumulated += length;
      return {
        ...seg,
        length,
        offset,
      };
    });
  }, [segments, circumference]);

  return (
    <div className="relative mx-auto flex size-[148px] items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Total paid ${formatCurrency(totalAmount)}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e4e4e7"
          strokeWidth={strokeWidth}
        />
        {computedSegments.map((seg) => (
          <circle
            key={seg.key}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${seg.length} ${circumference}`}
            strokeDashoffset={-seg.offset}
            strokeLinecap="butt"
          />
        ))}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-normal text-zinc-500">Total paid</span>
        <span className="mt-0.5 text-xl font-normal tracking-tight tabular-nums text-zinc-950">
          {formatCurrency(totalAmount)}
        </span>
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null);
  const [banner, setBanner] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('booked-desc');

  const refreshBookings = useCallback(async () => {
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setBanner({ type: 'error', message: extractApiError(err, 'Failed to load bookings') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchMyBookings()
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((err) => {
        if (active) {
          setBanner({ type: 'error', message: extractApiError(err, 'Failed to load bookings') });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRequestCancel = (bookingId) => {
    const target = bookings.find((b) => b._id === bookingId);
    if (target) {
      setPendingCancel(target);
    }
  };

  const handleConfirmCancel = async () => {
    if (!pendingCancel) return;
    const bookingId = pendingCancel._id;
    setCancellingId(bookingId);
    setBanner(null);
    try {
      await cancelBooking(bookingId);
      setPendingCancel(null);
      setBanner({
        type: 'success',
        message: 'Booking cancelled and seats restored.',
      });
      await refreshBookings();
    } catch (err) {
      setPendingCancel(null);
      setBanner({ type: 'error', message: extractApiError(err, 'Could not cancel booking') });
    } finally {
      setCancellingId(null);
    }
  };

  const summary = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === BOOKING_STATUS.CONFIRMED);
    const cancelled = bookings.filter((b) => b.status === BOOKING_STATUS.CANCELLED);
    const upcoming = confirmed.filter((b) => b.event && !isEventPast(b.event.dateTime));
    const activeTickets = confirmed.reduce((sum, b) => sum + (Number(b.tickets) || 0), 0);
    const activeSpend = confirmed.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
    const cancelledSpend = cancelled.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

    const byCategory = new Map();
    for (const b of confirmed) {
      const cat = b.event?.category || 'other';
      byCategory.set(cat, (byCategory.get(cat) || 0) + (Number(b.totalPrice) || 0));
    }

    const chartSegments = [...byCategory.entries()]
      .filter(([, amt]) => amt > 0)
      .map(([cat, amt]) => ({
        key: cat,
        label: getCategoryLabel(cat),
        amount: amt,
        color: CATEGORY_RING_COLORS[cat] || '#71717a',
      }));

    return {
      totalCount: bookings.length,
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      upcomingCount: upcoming.length,
      activeTickets,
      activeSpend,
      cancelledSpend,
      chartSegments,
    };
  }, [bookings]);

  const filterTabs = useMemo(
    () => [
      { id: 'all', label: 'All Passes', badge: summary.totalCount },
      { id: BOOKING_STATUS.CONFIRMED, label: 'Confirmed', badge: summary.confirmedCount },
      { id: BOOKING_STATUS.CANCELLED, label: 'Cancelled', badge: summary.cancelledCount },
    ],
    [summary]
  );

  const visibleBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (q) {
        const name = String(b.event?.name || '').toLowerCase();
        const venue = String(b.event?.venue || '').toLowerCase();
        if (!name.includes(q) && !venue.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'event-asc') {
      sorted.sort((a, b) => new Date(a.event?.dateTime || 0) - new Date(b.event?.dateTime || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.totalPrice || 0) - Number(a.totalPrice || 0));
    } else {
      sorted.sort((a, b) => new Date(b.bookedAt || 0) - new Date(a.bookedAt || 0));
    }
    return sorted;
  }, [bookings, statusFilter, searchQuery, sortBy]);

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-normal tracking-tight text-zinc-950 sm:text-3xl">
            My Bookings
          </h1>
          <p className="mt-1 text-[16px] font-normal text-zinc-600">
            Manage your digital passes, review venue details, or cancel upcoming bookings before the event starts.
          </p>
        </div>
        <Link
          to={ROUTES.HOME}
          className="btn-tactile inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-zinc-900 px-5 py-2.5 text-[15px] font-normal text-white shadow-xs hover:bg-zinc-800"
        >
          <HugeiconsIcon icon={Ticket02Icon} size={17} strokeWidth={1.7} />
          <span>Browse Events</span>
        </Link>
      </div>

      {/* Improved Top Filter Bar: Tabs + Search + Sort */}
      {!loading && bookings.length > 0 && (
        <div className="surface-card relative z-20 flex flex-col justify-between gap-3.5 rounded-2xl p-3.5 lg:flex-row lg:items-center lg:px-4">
          <TabGroup
            tabs={filterTabs}
            activeId={statusFilter}
            onTabChange={setStatusFilter}
          />

          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center lg:max-w-xl lg:justify-end">
            <div className="relative flex-1 sm:max-w-xs">
              <HugeiconsIcon
                icon={Search01Icon}
                size={16}
                strokeWidth={1.7}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                aria-label="Filter bookings by event or venue"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search passes or venues..."
                className="min-h-[44px] w-full rounded-full bg-white py-2 pr-4 pl-10 text-[15px] font-normal text-zinc-900 ring-1 ring-zinc-200 placeholder:text-zinc-400 focus:ring-zinc-400 focus:outline-none"
              />
            </div>

            <div className="w-full sm:w-52">
              <CustomSelect
                id="bookings-sort"
                ariaLabel="Sort bookings"
                roundedFull
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
              />
            </div>
          </div>
        </div>
      )}

      {banner && (
        <StatusBanner
          type={banner.type}
          message={banner.message}
          onClose={() => setBanner(null)}
        />
      )}

      {loading ? (
        <BookingsPageSkeleton count={3} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="You haven't booked any tickets yet. Explore upcoming events to reserve your seats."
          action={
            <Link
              to={ROUTES.HOME}
              className="btn-tactile inline-flex min-h-[44px] items-center rounded-full bg-zinc-900 px-5 py-2.5 text-[15px] font-normal text-white hover:bg-zinc-800"
            >
              Explore Events
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col items-start gap-6 lg:flex-row">
          {/* Main Bookings List */}
          <div className="w-full min-w-0 flex-1 space-y-4">
            {visibleBookings.length === 0 ? (
              <EmptyState
                title="No matching bookings"
                description="Try clearing your search or switching pass status tabs."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                    className="btn-tactile inline-flex min-h-[42px] items-center rounded-full bg-zinc-900 px-5 py-2 text-[15px] font-normal text-white hover:bg-zinc-800"
                  >
                    Show all passes
                  </button>
                }
              />
            ) : (
              visibleBookings.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  onCancel={handleRequestCancel}
                  cancellingId={cancellingId}
                />
              ))
            )}
          </div>

          {/* Right Side Total Cost & Round Donut Summary Panel */}
          <aside
            aria-label="Spending summary"
            className="surface-card w-full shrink-0 space-y-5 rounded-2xl p-6 lg:sticky lg:top-20 lg:w-84 xl:w-92"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5">
              <h2 className="text-lg font-normal text-zinc-950">Payment Summary</h2>
              <span className="text-sm font-normal tabular-nums text-zinc-500">
                {summary.confirmedCount} active
              </span>
            </div>

            <SpendingDonutChart
              segments={summary.chartSegments}
              totalAmount={summary.activeSpend}
            />

            {summary.chartSegments.length > 0 && (
              <div className="space-y-2 border-t border-zinc-100 pt-4">
                {summary.chartSegments.map((seg) => (
                  <div
                    key={seg.key}
                    className="flex items-center justify-between text-[14.5px] font-normal"
                  >
                    <span className="flex items-center gap-2 text-zinc-700">
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span>{seg.label}</span>
                    </span>
                    <span className="tabular-nums text-zinc-950">
                      {formatCurrency(seg.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2.5 border-t border-zinc-100 pt-4 text-[15px] font-normal">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Total cost paid</span>
                <span className="tabular-nums text-zinc-950">
                  {formatCurrency(summary.activeSpend)}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-600">
                <span>Tickets reserved</span>
                <span className="tabular-nums text-zinc-950">{summary.activeTickets}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-600">
                <span>Upcoming events</span>
                <span className="tabular-nums text-zinc-950">{summary.upcomingCount}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-600">
                <span>Cancelled value</span>
                <span className="tabular-nums text-zinc-500">
                  {formatCurrency(summary.cancelledSpend)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      <AnimatePresence>
        {pendingCancel && (
          <ConfirmModal
            title="Cancel Booking"
            description={`Are you sure you want to cancel ${pendingCancel.tickets} ${
              pendingCancel.tickets === 1 ? 'ticket' : 'tickets'
            } for "${pendingCancel.event?.name || 'this event'}"? Seats will be released immediately.`}
            cancelLabel="Keep Booking"
            confirmLabel="Confirm Cancel"
            submitting={cancellingId === pendingCancel._id}
            onCancel={() => setPendingCancel(null)}
            onConfirm={handleConfirmCancel}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
