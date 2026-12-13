import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EventCard from '../../src/components/events/EventCard';

describe('EventCard', () => {
  const baseEvent = {
    _id: 'ev1',
    eventCode: 'ROCK-01',
    name: 'Rock Concert',
    venue: 'Main Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 90,
    seatsAvailable: 12,
  };

  it('enables Book button for upcoming event with seats and triggers callback', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(<EventCard event={baseEvent} onBook={onBook} />);

    const bookBtn = screen.getByRole('button', { name: /book/i });
    expect(bookBtn).toBeEnabled();

    await user.click(bookBtn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables Book button when sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />);

    const soldOutBtn = screen.getByRole('button', { name: /sold out/i });
    expect(soldOutBtn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastDate = new Date(Date.now() - 3600 * 1000).toISOString();
    render(<EventCard event={{ ...baseEvent, dateTime: pastDate }} onBook={vi.fn()} />);

    const pastBtn = screen.getByRole('button', { name: /event started/i });
    expect(pastBtn).toBeDisabled();
  });
});
