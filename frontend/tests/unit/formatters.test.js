import { describe, expect, it } from 'vitest';
import { formatCurrency, isEventPast } from '../../src/utils/formatters';

describe('formatters', () => {
  it('formats USD currency cleanly', () => {
    expect(formatCurrency(75)).toBe('$75.00');
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('detects past vs upcoming event dates', () => {
    const now = new Date('2026-06-01T12:00:00Z');
    expect(isEventPast('2026-05-01T12:00:00Z', now)).toBe(true);
    expect(isEventPast('2026-07-01T12:00:00Z', now)).toBe(false);
  });
});
