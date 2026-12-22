/** "Tue, Jan 6, 2:30 PM" in the device's time zone. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** A sensible default start: the next half hour, at least an hour from now. */
export function nextSlot(hoursAhead = 1): Date {
  const date = new Date(Date.now() + hoursAhead * 3_600_000);
  date.setMinutes(date.getMinutes() < 30 ? 30 : 60, 0, 0);
  return date;
}
