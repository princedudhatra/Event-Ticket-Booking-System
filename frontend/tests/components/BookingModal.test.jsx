import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookingModal from '../../src/components/events/BookingModal';

describe('BookingModal', () => {
  const event = {
    _id: 'ev1',
    eventCode: 'CONF-26',
    name: 'Tech Summit',
    venue: 'Expo Hall',
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    ticketPrice: 50,
    seatsAvailable: 5,
  };

  it('updates live total price and submits selected ticket count', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockResolvedValue(undefined);

    render(<BookingModal event={event} onClose={vi.fn()} onConfirm={onConfirm} />);

    expect(screen.getAllByText('$50.00').length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByText('$100.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith('ev1', 2);
  });
});
