import { describe, expect, it } from "vitest";
import { inPersonBooking } from "./booking-meeting";

describe("Rendez-vous en présentiel", () => {
  it("désactive la réunion en ligne dans la réservation Microsoft", () => {
    expect(inPersonBooking.isLocationOnline).toBe(false);
  });

  it("transmet les instructions de présentiel dans le champ envoyé au demandeur", () => {
    const payload = JSON.parse(JSON.stringify(inPersonBooking));
    expect(payload.additionalInformation).toBe(inPersonBooking.additionalInformation);
    expect(payload.additionalInformation).not.toBeUndefined();
    expect(payload.serviceLocation.displayName).toBe(inPersonBooking.serviceLocation.displayName);
    expect(payload).not.toHaveProperty("joinWebUrl");
  });
});