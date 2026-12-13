import { STORAGE_KEYS } from '../constants';
import {
  filterMockEvents,
  getMockEvents,
  mockAddSeats,
  mockBookTickets,
  mockCreateEvent,
  mockDeleteEvent,
  mockDeleteEventImage,
  mockUpdateEvent,
} from '../data/mockData';
import { recordBookingRevenue } from '../utils/revenueTracker';
import apiClient from './client';

function isDemoSession() {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return Boolean(token && token.startsWith('demo-token-'));
}

function shouldFallbackToMock(err) {
  return !err?.response || err.response.status >= 500 || err.response.status === 404;
}

function buildEventRequestBody(payload) {
  const { imageFile, removeImage, ...fields } = payload;
  if (!imageFile && !removeImage) {
    return { body: fields, headers: undefined };
  }

  const formData = new FormData();
  for (const [key, val] of Object.entries(fields)) {
    if (val !== undefined && val !== null) {
      formData.append(key, String(val));
    }
  }
  if (imageFile) {
    formData.append('image', imageFile);
  }
  if (removeImage) {
    formData.append('removeImage', 'true');
  }
  return {
    body: formData,
    headers: { 'Content-Type': undefined },
  };
}

export async function fetchEvents(params = {}) {
  if (isDemoSession()) {
    return filterMockEvents(getMockEvents(), params);
  }
  try {
    const { data } = await apiClient.get('/events', { params });
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err) || err?.response?.status === 401) {
      return filterMockEvents(getMockEvents(), params);
    }
    throw err;
  }
}

export async function searchEvents(filters = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  if (isDemoSession()) {
    return filterMockEvents(getMockEvents(), cleanParams);
  }
  try {
    const { data } = await apiClient.get('/events/search', { params: cleanParams });
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err) || err?.response?.status === 401) {
      return filterMockEvents(getMockEvents(), cleanParams);
    }
    throw err;
  }
}

export async function createEvent(payload) {
  if (isDemoSession()) {
    return mockCreateEvent(payload);
  }
  const { body, headers } = buildEventRequestBody(payload);
  try {
    const { data } = await apiClient.post('/events', body, headers ? { headers } : undefined);
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      return mockCreateEvent(payload);
    }
    throw err;
  }
}

export async function updateEvent(id, payload) {
  if (isDemoSession()) {
    return mockUpdateEvent(id, payload);
  }
  const { body, headers } = buildEventRequestBody(payload);
  try {
    const { data } = await apiClient.put(`/events/${id}`, body, headers ? { headers } : undefined);
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      return mockUpdateEvent(id, payload);
    }
    throw err;
  }
}

export async function deleteEventImage(id) {
  if (isDemoSession()) {
    return mockDeleteEventImage(id);
  }
  try {
    const { data } = await apiClient.delete(`/events/${id}/image`);
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      return mockDeleteEventImage(id);
    }
    throw err;
  }
}

export async function deleteEvent(id) {
  if (isDemoSession()) {
    return mockDeleteEvent(id);
  }
  try {
    const { data } = await apiClient.delete(`/events/${id}`);
    return data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      return mockDeleteEvent(id);
    }
    throw err;
  }
}

export async function bookEventTickets(eventId, tickets) {
  if (isDemoSession()) {
    const booking = mockBookTickets(eventId, tickets);
    recordBookingRevenue(booking.event, tickets);
    return booking;
  }
  try {
    const { data } = await apiClient.post(`/events/${eventId}/book`, { tickets });
    const booking = data.data;
    if (booking?.event) {
      recordBookingRevenue(booking.event, tickets);
    }
    return booking;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      const booking = mockBookTickets(eventId, tickets);
      recordBookingRevenue(booking.event, tickets);
      return booking;
    }
    throw err;
  }
}

export async function addEventSeats(eventId, seats) {
  if (isDemoSession()) {
    return mockAddSeats(eventId, seats);
  }
  try {
    const { data } = await apiClient.post(`/events/${eventId}/add-seats`, { seats });
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      return mockAddSeats(eventId, seats);
    }
    throw err;
  }
}
