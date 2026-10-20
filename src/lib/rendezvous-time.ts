/** Shared appointment timing for the Bookings request and member notifications. */
export function rendezVousEnd(start: Date): Date {
  return new Date(start.getTime() + 90 * 60 * 1000);
}