import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookingCard from '../../src/components/bookings/BookingCard';

describe('BookingCard', () => {
  const futureEvent = {
    eventCode: 'SHOW-1',
    name: 'Comedy Night',
    venue: 'Downtown Club',
    dateTime: new Date(Date.now() + 86400000).toISOString(),
  };

  it('shows Cancel Booking button for confirmed upcoming booking', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(
      <BookingCard
        booking={{
          _id: 'b1',
          tickets: 2,
          totalPrice: 80,
          status: 'confirmed',
          bookedAt: new Date().toISOString(),
          event: futureEvent,
        }}
        onCancel={onCancel}
        cancellingId={null}
      />
    );

    const cancelBtn = screen.getByRole('button', { name: /cancel booking/i });
    await user.click(cancelBtn);
    expect(onCancel).toHaveBeenCalledWith('b1');
  });

  it('hides Cancel button for already cancelled booking', () => {
    render(
      <BookingCard
        booking={{
          _id: 'b2',
          tickets: 1,
          totalPrice: 40,
          status: 'cancelled',
          bookedAt: new Date().toISOString(),
          event: futureEvent,
        }}
        onCancel={vi.fn()}
        cancellingId={null}
      />
    );

    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});
