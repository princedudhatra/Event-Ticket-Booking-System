import { useCallback, useEffect, useMemo, useState } from 'react';
import { Add01Icon, AddCircleIcon, Delete02Icon, Edit02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence } from 'motion/react';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  fetchEvents,
  updateEvent,
} from '../api/eventsApi';
import AddSeatsModal from '../components/admin/AddSeatsModal';
import AdminConsoleSkeleton from '../components/admin/AdminConsoleSkeleton';
import EventFormModal from '../components/admin/EventFormModal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import StatusBanner from '../components/common/StatusBanner';
import { getEventImage } from '../utils/eventImages';
import { extractApiError, formatCurrency, formatDateTime, isEventPast } from '../utils/formatters';
import { getEventBookingMetrics } from '../utils/revenueTracker';

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, event: null });
  const [seatsEvent, setSeatsEvent] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAllEvents = useCallback(async () => {
    try {
      const data = await fetchEvents({ includePast: 'true' });
      setEvents(data);
    } catch (err) {
      setBanner({ type: 'error', message: extractApiError(err, 'Failed to load events') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchEvents({ includePast: 'true' })
      .then((data) => {
        if (active) setEvents(data);
      })
      .catch((err) => {
        if (active) {
          setBanner({ type: 'error', message: extractApiError(err, 'Failed to load events') });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveEvent = async (payload) => {
    try {
      if (formModal.event) {
        await updateEvent(formModal.event._id, payload);
        setBanner({ type: 'success', message: 'Event updated successfully.' });
      } else {
        await createEvent(payload);
        setBanner({ type: 'success', message: 'Event created successfully.' });
      }
      setFormModal({ open: false, event: null });
      await loadAllEvents();
    } catch (err) {
      throw new Error(extractApiError(err, 'Could not save event'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteEvent(pendingDelete._id);
      setBanner({ type: 'success', message: `Deleted "${pendingDelete.name}".` });
      setPendingDelete(null);
      await loadAllEvents();
    } catch (err) {
      setPendingDelete(null);
      setBanner({ type: 'error', message: extractApiError(err, 'Failed to delete event') });
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    try {
      await addEventSeats(eventId, seats);
      setSeatsEvent(null);
      setBanner({ type: 'success', message: `Added ${seats} seats successfully.` });
      await loadAllEvents();
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to add seats'));
    }
  };

  const stats = useMemo(() => {
    const upcomingCount = events.filter((ev) => !isEventPast(ev.dateTime)).length;
    const totalOpenSeats = events.reduce((acc, ev) => acc + (ev.seatsAvailable || 0), 0);
    let totalBookedTickets = 0;
    let totalRevenue = 0;
    for (const ev of events) {
      const m = getEventBookingMetrics(ev);
      totalBookedTickets += m.bookedTickets;
      totalRevenue += m.totalRevenue;
    }
    return { upcomingCount, totalOpenSeats, totalBookedTickets, totalRevenue };
  }, [events]);

  if (loading) {
    return <AdminConsoleSkeleton rows={5} />;
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-zinc-950 sm:text-[32px]">
            Admin Event Console
          </h1>
          <p className="mt-1.5 text-[16px] font-normal text-zinc-700">
            Create, edit, delete events, upload cover images, and manage seat inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ open: true, event: null })}
          className="btn-tactile inline-flex min-h-[46px] items-center gap-2 self-start rounded-full bg-zinc-900 px-6 py-2.5 text-[15.5px] font-normal text-white shadow-xs hover:bg-zinc-800"
        >
          <HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={1.8} />
          <span>Create Event</span>
        </button>
      </div>

      {events.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div className="surface-card rounded-2xl p-5">
            <span className="text-[14.5px] font-normal text-zinc-700">Total events</span>
            <p className="mt-1.5 text-3xl font-normal tabular-nums text-zinc-950">{events.length}</p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <span className="text-[14.5px] font-normal text-zinc-700">Upcoming</span>
            <p className="mt-1.5 text-3xl font-normal tabular-nums text-zinc-950">
              {stats.upcomingCount}
            </p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <span className="text-[14.5px] font-normal text-zinc-700">Booked tickets</span>
            <p className="mt-1.5 text-3xl font-normal tabular-nums text-zinc-950">
              {stats.totalBookedTickets}
            </p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <span className="text-[14.5px] font-normal text-zinc-700">Open seats</span>
            <p className="mt-1.5 text-3xl font-normal tabular-nums text-zinc-950">
              {stats.totalOpenSeats}
            </p>
          </div>
          <div className="surface-card col-span-2 rounded-2xl p-5 sm:col-span-1">
            <span className="text-[14.5px] font-normal text-zinc-700">Total revenue</span>
            <p className="mt-1.5 text-3xl font-normal tabular-nums text-zinc-950">
              {formatCurrency(stats.totalRevenue)}
            </p>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {banner && (
          <StatusBanner
            key={banner.message}
            type={banner.type}
            message={banner.message}
            onClose={() => setBanner(null)}
          />
        )}
      </AnimatePresence>

      {events.length === 0 ? (
        <EmptyState
          title="No events created yet"
          description="Create your first event to open ticket bookings."
          action={
            <button
              type="button"
              onClick={() => setFormModal({ open: true, event: null })}
              className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-[15.5px] font-normal text-white hover:bg-zinc-800"
            >
              <HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={1.8} />
              <span>Create Event</span>
            </button>
          }
        />
      ) : (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-200 text-left text-[15.5px] font-normal">
              <thead className="bg-zinc-50 text-[14.5px] font-normal text-zinc-800">
                <tr>
                  <th className="px-5 py-4 font-normal">Event</th>
                  <th className="px-5 py-4 font-normal">Category</th>
                  <th className="px-5 py-4 font-normal">Venue &amp; Date</th>
                  <th className="px-5 py-4 font-normal">Price</th>
                  <th className="px-5 py-4 font-normal">Booked</th>
                  <th className="px-5 py-4 font-normal">Total Revenue</th>
                  <th className="px-5 py-4 font-normal">Seats</th>
                  <th className="px-5 py-4 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {events.map((event) => {
                  const past = isEventPast(event.dateTime);
                  const { bookedTickets, totalRevenue } = getEventBookingMetrics(event);
                  return (
                    <tr
                      key={event._id}
                      className="transition-colors duration-150 hover:bg-zinc-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={getEventImage(event)}
                            alt={event.name}
                            width={52}
                            height={52}
                            className="size-13 shrink-0 rounded-xl bg-zinc-100 object-cover ring-1 ring-black/10"
                          />
                          <div>
                            <div className="text-[16.5px] font-normal text-zinc-950">
                              {event.name}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2">
                              <span className="font-mono text-[13.5px] text-zinc-700">
                                #{event.eventCode}
                              </span>
                              {past && (
                                <span className="text-[13.5px] font-normal text-amber-700">
                                  • Past
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 capitalize text-zinc-800">{event.category}</td>
                      <td className="px-5 py-4 text-zinc-900">
                        <div className="text-[15.5px] text-zinc-900">{event.venue}</div>
                        <div className="mt-0.5 text-[14px] tabular-nums text-zinc-700">
                          {formatDateTime(event.dateTime)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[16px] font-normal tabular-nums text-zinc-950">
                        {formatCurrency(event.ticketPrice)}
                      </td>
                      <td className="px-5 py-4 text-[16px] font-normal tabular-nums text-zinc-950">
                        {bookedTickets}
                      </td>
                      <td className="px-5 py-4 text-[16px] font-normal tabular-nums text-zinc-950">
                        {formatCurrency(totalRevenue)}
                      </td>
                      <td className="px-5 py-4 text-[16px]">
                        <span
                          className={`font-normal tabular-nums ${
                            event.seatsAvailable === 0
                              ? 'text-red-600'
                              : event.seatsAvailable <= 10
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          {event.seatsAvailable}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSeatsEvent(event)}
                            title="Add seats"
                            className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-[14.5px] font-normal text-white hover:bg-zinc-800"
                          >
                            <HugeiconsIcon icon={AddCircleIcon} size={16} strokeWidth={1.7} />
                            <span>Seats</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormModal({ open: true, event })}
                            title="Edit event"
                            className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-[14.5px] font-normal text-zinc-900 hover:bg-zinc-50"
                          >
                            <HugeiconsIcon icon={Edit02Icon} size={16} strokeWidth={1.7} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(event)}
                            title="Delete event"
                            className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-[14.5px] font-normal text-zinc-900 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={1.7} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {formModal.open && (
          <EventFormModal
            key={formModal.event?._id || 'new-event'}
            initialEvent={formModal.event}
            onClose={() => setFormModal({ open: false, event: null })}
            onSave={handleSaveEvent}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {seatsEvent && (
          <AddSeatsModal
            key={seatsEvent._id}
            event={seatsEvent}
            onClose={() => setSeatsEvent(null)}
            onAddSeats={handleAddSeats}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pendingDelete && (
          <ConfirmModal
            title="Delete Event"
            description={`Are you sure you want to delete "${pendingDelete.name}" (#${pendingDelete.eventCode})? This action cannot be undone.`}
            cancelLabel="Keep Event"
            confirmLabel="Delete Event"
            submitting={deleting}
            onCancel={() => setPendingDelete(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
