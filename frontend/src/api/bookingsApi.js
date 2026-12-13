import { STORAGE_KEYS } from '../constants';
import { getMockBookings, mockCancelBooking } from '../data/mockData';
import { recordCancellationRevenue } from '../utils/revenueTracker';
import apiClient from './client';

function isDemoSession() {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return Boolean(token && token.startsWith('demo-token-'));
}

function shouldFallbackToMock(err) {
  return !err?.response || err.response.status >= 500 || err.response.status === 404;
}

export async function fetchMyBookings() {
  if (isDemoSession()) {
    return getMockBookings();
  }
  try {
    const { data } = await apiClient.get('/bookings/me');
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      return getMockBookings();
    }
    throw err;
  }
}

export async function cancelBooking(bookingId) {
  if (isDemoSession()) {
    const updated = mockCancelBooking(bookingId);
    recordCancellationRevenue(updated);
    return updated;
  }
  try {
    const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`);
    recordCancellationRevenue(data.data);
    return data.data;
  } catch (err) {
    if (shouldFallbackToMock(err)) {
      const updated = mockCancelBooking(bookingId);
      recordCancellationRevenue(updated);
      return updated;
    }
    throw err;
  }
}
