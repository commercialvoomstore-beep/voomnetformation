import { describe, expect, it } from "vitest";
import { rendezVousEnd, rendezVousSlots, isWeekend, isValidSlot } from "./rendezvous-time";

describe("Règles des rendez-vous", () => {
  it("dure 15 minutes : 09:00 à 09:15", () => {
    const start = new Date("2026-12-30T09:00:00Z");
    expect(rendezVousEnd(start).toISOString()).toBe("2026-12-30T09:15:00.000Z");
  });
  it("créneaux de 09:00 à 15:45 (fin 16:00)", () => {
    const s = rendezVousSlots();
    expect(s[0]).toBe("09:00");
    expect(s[s.length - 1]).toBe("15:45");
    expect(isValidSlot("08:45")).toBe(false);
    expect(isValidSlot("16:00")).toBe(false);
  });
  it("samedi et dimanche interdits", () => {
    expect(isWeekend("2026-10-24")).toBe(true);
    expect(isWeekend("2026-10-25")).toBe(true);
    expect(isWeekend("2026-10-26")).toBe(false);
  });
});
