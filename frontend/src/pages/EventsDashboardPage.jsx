import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useNavigate } from 'react-router-dom';
import { bookEventTickets, fetchEvents, searchEvents } from '../api/eventsApi';
import EmptyState from '../components/common/EmptyState';
import StatusBanner from '../components/common/StatusBanner';
import TabGroup from '../components/common/TabGroup';
import BookingModal from '../components/events/BookingModal';
import DashboardSidebarFilters from '../components/events/DashboardSidebarFilters';
import EventCard from '../components/events/EventCard';
import EventCardSkeleton from '../components/events/EventCardSkeleton';
import EventFilters from '../components/events/EventFilters';
import { ROUTES } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../utils/formatters';

const INITIAL_FILTERS = {
  query: '',
  venue: '',
  category: '',
  dateRange: '',
  minPrice: '',
  maxPrice: '',
  timeOfDay: '',
  availability: '',
  sortBy: 'price-asc',
};

const SORT_TABS = [
  { id: 'price-asc', label: 'Cheapest' },
  { id: 'date-asc', label: 'Soonest' },
  { id: 'seats-desc', label: 'Most Seats' },
  { id: 'featured', label: 'Featured' },
];

function buildApiFilters(filters) {
  const apiParams = {};
  if (filters.query.trim()) apiParams.name = filters.query.trim();
  if (filters.minPrice !== '') apiParams.minPrice = Number(filters.minPrice);
  if (filters.maxPrice !== '') apiParams.maxPrice = Number(filters.maxPrice);

  if (filters.dateRange === '7d' || filters.dateRange === '30d') {
    const now = new Date();
    const end = new Date();
    end.setDate(now.getDate() + (filters.dateRange === '7d' ? 7 : 30));
    apiParams.startDate = now.toISOString();
    apiParams.endDate = end.toISOString();
  }

  return apiParams;
}

export default function EventsDashboardPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const hasMountedRef = useRef(false);

  const loadEvents = useCallback(async (activeFilters, showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const apiParams = buildApiFilters(activeFilters);
      const hasFilters = Object.keys(apiParams).length > 0;
      const data = hasFilters ? await searchEvents(apiParams) : await fetchEvents();
      setEvents(data);
    } catch (err) {
      setBanner({ type: 'error', message: extractApiError(err, 'Failed to load events') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const activeParams = {
      query: filters.query,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      dateRange: filters.dateRange,
    };

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      loadEvents(activeParams, true);
      return undefined;
    }

    const timer = setTimeout(() => {
      loadEvents(activeParams, false);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters.query, filters.minPrice, filters.maxPrice, filters.dateRange, loadEvents]);

  const visibleEvents = useMemo(() => {
    const venueQuery = filters.venue.trim().toLowerCase();

    const filtered = events.filter((ev) => {
      if (filters.category && ev.category !== filters.category) return false;
      if (venueQuery && !String(ev.venue || '').toLowerCase().includes(venueQuery)) return false;

      if (filters.timeOfDay) {
        const hour = new Date(ev.dateTime).getHours();
        if (filters.timeOfDay === 'morning' && (hour < 6 || hour >= 12)) return false;
        if (filters.timeOfDay === 'afternoon' && (hour < 12 || hour >= 18)) return false;
        if (filters.timeOfDay === 'evening' && hour < 18) return false;
      }

      if (filters.availability) {
        const seats = Number(ev.seatsAvailable) || 0;
        if (filters.availability === 'available' && seats <= 0) return false;
        if (filters.availability === 'low' && (seats <= 0 || seats > 10)) return false;
        if (filters.availability === 'soldout' && seats > 0) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => Number(a.ticketPrice) - Number(b.ticketPrice));
        break;
      case 'date-asc':
        sorted.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
        break;
      case 'seats-desc':
        sorted.sort((a, b) => Number(b.seatsAvailable) - Number(a.seatsAvailable));
        break;
      default:
        break;
    }
    return sorted;
  }, [events, filters]);

  const handleBookClick = (event) => {
    if (!isAuthenticated) {
      navigate(ROUTES.REGISTER, { state: { from: { pathname: ROUTES.HOME } } });
      return;
    }
    setSelectedEvent(event);
  };

  const handleConfirmBooking = async (eventId, tickets) => {
    try {
      await bookEventTickets(eventId, tickets);
      setSelectedEvent(null);
      setBanner({
        type: 'success',
        message: `Successfully booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}!`,
      });
      await loadEvents(filters, false);
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to book tickets'));
    }
  };

  const hasAnyFilter =
    Boolean(filters.query) ||
    Boolean(filters.venue) ||
    Boolean(filters.category) ||
    Boolean(filters.dateRange) ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    Boolean(filters.timeOfDay) ||
    Boolean(filters.availability);

  return (
    <div className="space-y-6">
      {banner && (
        <StatusBanner
          type={banner.type}
          message={banner.message}
          onClose={() => setBanner(null)}
        />
      )}

      {/* Black & White Hero + Overlapping Search & Dropdowns */}
      <EventFilters filters={filters} onChange={setFilters} />

      {/* 2-Column Layout: Sticky Left Filter Sidebar + Scrollable Event Cards */}
      <div className="relative z-10 flex flex-col items-start gap-6 lg:flex-row">
        <div className="w-full shrink-0 lg:sticky lg:top-20 lg:w-68">
          <DashboardSidebarFilters
            events={events}
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(INITIAL_FILTERS)}
          />
        </div>

        {/* Main Events Feed */}
        <section aria-label="Upcoming events" className="min-w-0 flex-1 space-y-5">
          <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-normal tracking-tight text-zinc-950">
                Upcoming Live Events
              </h2>
              <p className="mt-0.5 text-[15px] font-normal text-zinc-500 tabular-nums">
                {loading
                  ? 'Loading live events...'
                  : `${visibleEvents.length} ${visibleEvents.length === 1 ? 'event' : 'events'} available`}
              </p>
            </div>

            <TabGroup
              tabs={SORT_TABS}
              activeId={filters.sortBy}
              onTabChange={(tabId) => setFilters((prev) => ({ ...prev, sortBy: tabId }))}
            />
          </div>

          {loading ? (
            <EventCardSkeleton count={4} />
          ) : visibleEvents.length === 0 ? (
            <EmptyState
              title="No matching events"
              description="Try adjusting your search or filter selection."
              action={
                hasAnyFilter ? (
                  <button
                    type="button"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="btn-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2 text-[15px] font-normal text-white hover:bg-zinc-800"
                  >
                    <HugeiconsIcon icon={RotateLeft01Icon} size={15} strokeWidth={1.7} />
                    <span>Reset filters</span>
                  </button>
                ) : null
              }
            />
          ) : (
            <div className="space-y-4">
              {visibleEvents.map((event) => (
                <EventCard key={event._id} event={event} onBook={handleBookClick} />
              ))}
            </div>
          )}
        </section>
      </div>

      {selectedEvent && (
        <BookingModal
          key={selectedEvent._id}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}
