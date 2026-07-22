import { describe, expect, it } from 'vitest';
import { formatDuration, toLocalDateString, toLocalISOString } from './format';

describe('toLocalISOString / toLocalDateString', () => {
  it('preserves the local calendar date and time with no timezone shift', () => {
    const date = new Date(2026, 6, 21, 23, 45, 0); // July 21, 2026, 11:45 PM local
    expect(toLocalISOString(date)).toBe('2026-07-21T23:45:00');
    expect(toLocalDateString(date)).toBe('2026-07-21');
  });

  it('pads single-digit months, days, hours, and minutes', () => {
    const date = new Date(2026, 0, 5, 6, 5, 0); // Jan 5, 2026, 6:05 AM
    expect(toLocalISOString(date)).toBe('2026-01-05T06:05:00');
  });

  it('round-trips through Date.parse as local time (no UTC drift)', () => {
    const date = new Date(2026, 6, 21, 23, 45, 0);
    const roundTripped = new Date(toLocalISOString(date));
    expect(roundTripped.getTime()).toBe(date.getTime());
  });
});

describe('formatDuration', () => {
  it('formats hours and minutes together', () => {
    expect(formatDuration(125)).toBe('2h 5m');
  });

  it('formats whole hours without minutes', () => {
    expect(formatDuration(120)).toBe('2h');
  });

  it('formats minutes only under an hour', () => {
    expect(formatDuration(45)).toBe('45m');
  });
});
