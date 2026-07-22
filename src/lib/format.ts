/**
 * Formats a Date as a local wall-clock ISO-like string with NO timezone offset
 * (e.g. "2026-07-21T14:05:00"). Per the ECMA-262 Date Time String Format, a
 * date-time string with no offset is parsed back as local time, so this round-trips
 * through `new Date(str)` / `Date.parse(str)` without any UTC conversion drift —
 * unlike `Date.prototype.toISOString()`, which always converts to UTC and can shift
 * the calendar date for evening flights.
 */
export function toLocalISOString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export function toLocalDateString(date: Date): string {
  return toLocalISOString(date).slice(0, 10);
}

export function formatTime(localIso: string): string {
  return new Date(localIso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateLabel(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}
