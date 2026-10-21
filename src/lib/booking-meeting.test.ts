import { describe, expect, it } from "vitest";
import { inPersonBooking } from "./booking-meeting";

describe("Rendez-vous en présentiel", () => {
  it("désactive la réunion en ligne dans la réservation Microsoft", () => {
    expect(inPersonBooking.isLocationOnline).toBe(false);
  });

  it("transmet les instructions de présentiel dans le champ envoyé au demandeur", () => {
    const payload = JSON.parse(JSON.stringify(inPersonBooking));
    expect(typeof payload.additionalInformation).toBe("string");
    expect(payload.additionalInformation.trim().length).toBeGreaterThan(0);
    expect(payload).not.toHaveProperty("serviceNotes");
    expect(payload).not.toHaveProperty("joinWebUrl");
  });
});