import { describe, expect, it, vi } from "vitest";
import { notifyBookingMembers } from "./booking-notifications.server";
import { rendezVousEnd } from "./rendezvous-time";

const booking = {
  bookingId: "booking-test-id",
  nom: "Candidat test",
  email: "candidate@example.com",
  telephone: "+2250102030405",
  formation: "Cuisinier",
  message: "Demande de renseignements",
  start: new Date("2026-12-30T09:00:00Z"),
  end: rendezVousEnd(new Date("2026-12-30T09:00:00Z")),
};

describe("Notifications aux membres Bookings", () => {
  it("notifie exactement les cinq adresses demandées en un seul envoi", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 202 }));
    expect(await notifyBookingMembers("test-token", booking, fetcher)).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const call = fetcher.mock.calls[0];
    if (!call) throw new Error("Notification non envoyée");
    const payload = JSON.parse(String(call[1]?.body));
    expect(payload.message.toRecipients.map((entry: { emailAddress: { address: string } }) => entry.emailAddress.address)).toEqual([
      "audrey.tade@voomnetformation.ci",
      "manager@voomnettechnology.ci",
      "williams.koffi@voomnettechnology.ci",
      "sylvia.koffi@voomnettechnology.ci",
      "falone.keke@voomnetformation.ci",
    ]);
    expect(payload.message.body.content).toContain("booking-test-id");
    expect(payload.message.body.content).toContain("09:00 – 10:30 (Abidjan)");
  });

  it("n'envoie pas de notification sans réservation Microsoft créée", async () => {
    const fetcher = vi.fn<typeof fetch>();
    expect(await notifyBookingMembers("test-token", { ...booking, bookingId: null }, fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("ne relance pas une réservation si Microsoft refuse l'e-mail", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ error: { code: "ErrorAccessDenied" } }), { status: 403 }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await notifyBookingMembers("test-token", booking, fetcher)).toBe(false);
      expect(fetcher).toHaveBeenCalledTimes(1);
    } finally { log.mockRestore(); }
  });

  it("ne bloque pas une réservation si l'envoi rencontre une panne réseau", async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new Error("Network unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await notifyBookingMembers("test-token", booking, fetcher)).toBe(false);
    } finally { log.mockRestore(); }
  });
});