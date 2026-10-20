// Server-only: notify the requested members without assigning them to the appointment.
import { buildBookingEmail } from "./booking-email";
import { buildBookingPdf } from "./booking-pdf";
import { bookingPdfFilename, type BookingNotification } from "./booking-document";
const NOTIFICATION_SENDER = "contact@voomnetformation.ci";
const NOTIFICATION_RECIPIENTS = [
  "audrey.tade@voomnetformation.ci",
  "manager@voomnettechnology.ci",
  "williams.koffi@voomnettechnology.ci",
  "sylvia.koffi@voomnettechnology.ci",
  "falone.keke@voomnetformation.ci",
];

/** Graph 202 means accepted for sending, not confirmed delivery to recipients. */
export async function notifyBookingMembers(
  accessToken: string,
  booking: BookingNotification,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (!booking.bookingId) return false;

  try {
    const pdf = await buildBookingPdf(booking);
    const response = await fetcher(
      `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(NOTIFICATION_SENDER)}/sendMail`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            subject: "Nouveau rendez-vous — VOOMNET FORMATION",
            body: { contentType: "HTML", content: buildBookingEmail(booking) },
            attachments: [{
              "@odata.type": "#microsoft.graph.fileAttachment",
              name: bookingPdfFilename(booking),
              contentType: "application/pdf",
              contentBytes: Buffer.from(pdf).toString("base64"),
            }],
            toRecipients: NOTIFICATION_RECIPIENTS.map((address) => ({ emailAddress: { address } })),
            replyTo: [{ emailAddress: { address: booking.email, name: booking.nom } }],
          },
          saveToSentItems: true,
        }),
      },
    );
    if (response.status !== 202) {
      // Keep tokens and candidate details out of logs; log only the provider code.
      let code = "unknown";
      try {
        const failure = await response.json() as { error?: { code?: string } };
        code = failure.error?.code ?? code;
      } catch { /* A provider error is not necessarily JSON. */ }
      console.error("[rendez-vous] Member notification rejected:", response.status, code);
      return false;
    }
    return true;
  } catch {
    // Do not invalidate or recreate an already successful reservation when email fails.
    console.error("[rendez-vous] Member notification request failed");
    return false;
  }
}