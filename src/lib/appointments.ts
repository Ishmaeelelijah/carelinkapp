import type { Booking } from '../screens/ScheduleScreen';

/** When an appointment is over: the end of its slot, or one hour after a single start time. */
export function endsAt({ date, time }: Booking['details']) {
  if (!date) return undefined;
  const parts = time.split(' - ');
  const match = parts[parts.length - 1].match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return undefined;
  let hour = Number(match[1]) % (match[3] ? 12 : 24);
  if (match[3]?.toUpperCase() === 'PM') hour += 12;
  if (parts.length === 1) hour += 1;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, Number(match[2]));
}

/** Upcoming appointments whose time has passed show as completed. */
export const withStatus = (bookings: Booking[], now = new Date()): Booking[] =>
  bookings.map((b) => {
    const end = endsAt(b.details);
    return b.status === 'Upcoming' && end && end <= now ? { ...b, status: 'Completed' } : b;
  });
