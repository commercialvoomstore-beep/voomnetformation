/** Shared appointment rules for the form, the server, Bookings and notifications. */
export const RDV_DURATION_MIN = 15;
export const RDV_OPEN_HOUR = 9; // first slot 09:00
export const RDV_CLOSE_HOUR = 16; // last appointment ends at 16:00

export function rendezVousEnd(start: Date): Date {
  return new Date(start.getTime() + RDV_DURATION_MIN * 60 * 1000);
}

/** All start times "HH:MM" from 09:00 to 15:45. */
export function rendezVousSlots(): string[] {
  const out: string[] = [];
  for (let m = RDV_OPEN_HOUR * 60; m + RDV_DURATION_MIN <= RDV_CLOSE_HOUR * 60; m += RDV_DURATION_MIN) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

/** "YYYY-MM-DD" is Saturday or Sunday (Abidjan = UTC). */
export function isWeekend(date: string): boolean {
  const d = new Date(`${date}T12:00:00Z`).getUTCDay();
  return d === 0 || d === 6;
}

export function isValidSlot(heure: string): boolean {
  return rendezVousSlots().includes(heure);
}
