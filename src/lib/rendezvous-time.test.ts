import { describe, expect, it } from "vitest";
import { rendezVousEnd } from "./rendezvous-time";

describe("Durée des rendez-vous", () => {
  it("crée un rendez-vous de 1 h 30 : 09:00 à 10:30", () => {
    const start = new Date("2026-12-30T09:00:00Z");
    const end = rendezVousEnd(start);
    expect(end.toISOString()).toBe("2026-12-30T10:30:00.000Z");
    expect(end.getTime() - start.getTime()).toBe(90 * 60 * 1000);
  });
});