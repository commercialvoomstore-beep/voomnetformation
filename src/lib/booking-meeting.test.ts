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

  it("transmet l’adresse complète dans les instructions et le lieu du rendez-vous", () => {
    const payload = JSON.parse(JSON.stringify(inPersonBooking));
    const address = "Cocody Angré 9ème tranche star 14 – lot 320 ilot 15, 01 BP Abidjan 01, 12797";
    expect(payload.additionalInformation).toContain(address);
    expect(payload.serviceLocation.displayName).toContain(address);
  });

  it("transmet le lien Google Maps dans les instructions envoyées au demandeur", () => {
    const payload = JSON.parse(JSON.stringify(inPersonBooking));
    expect(payload.additionalInformation).toContain("https://maps.app.goo.gl/UNgfRNC2MFDieoE47");
  });
});