// Server-only: notify the requested members without assigning them to the appointment.
const NOTIFICATION_SENDER = "contact@voomnetformation.ci";
const NOTIFICATION_RECIPIENTS = [
  "audrey.tade@voomnetformation.ci",
  "manager@voomnettechnology.ci",
  "williams.koffi@voomnettechnology.ci",
  "sylvia.koffi@voomnettechnology.ci",
  "falone.keke@voomnetformation.ci",
];

type BookingNotification = {
  bookingId: string | null;
  nom: string;
  email: string;
  telephone: string;
  formation: string;
  message: string;
  start: Date;
  end: Date;
};

/** Graph 202 means accepted for sending, not confirmed delivery to recipients. */
export async function notifyBookingMembers(
  accessToken: string,
  booking: BookingNotification,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (!booking.bookingId) return false;

  const formatDate = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full", timeZone: "Africa/Abidjan",
  });
  const formatTime = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan",
  });
  const text = [
    "Un nouveau rendez-vous a été réservé sur le site VOOMNET FORMATION.",
    "",
    `Nom : ${booking.nom}`,
    `Date : ${formatDate.format(booking.start)}`,
    `Horaire : ${formatTime.format(booking.start)} – ${formatTime.format(booking.end)} (Abidjan)`,
    `E-mail : ${booking.email}`,
    `Téléphone : ${booking.telephone}`,
    booking.formation ? `Formation : ${booking.formation}` : "",
    booking.message ? `Message : ${booking.message}` : "",
    "",
    `Référence Microsoft Bookings : ${booking.bookingId}`,
    "Consulter le calendrier : https://bookings.cloud.microsoft/bookings/homepage",
  ].filter((line) => line !== "").join("\n");

  try {
    const response = await fetcher(
      `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(NOTIFICATION_SENDER)}/sendMail`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            subject: "Nouveau rendez-vous — VOOMNET FORMATION",
            body: { contentType: "Text", content: text },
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