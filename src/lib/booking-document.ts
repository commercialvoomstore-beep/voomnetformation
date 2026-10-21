export type BookingNotification = {
  bookingId: string | null;
  nom: string;
  email: string;
  telephone: string;
  formation: string;
  message: string;
  start: Date;
  end: Date;
};

export const bookingTheme = {
  navy: "#032b5f", gold: "#C9A44C", paper: "#ffffff",
  background: "#f2f5f8", muted: "#596579", line: "#dde4ec", pale: "#edf3fa",
};

export const VOOMNET_ADDRESS = "Cocody Angré 9ème tranche star 14 – lot 320 ilot 15, 01 BP Abidjan 01, 12797";
export const VOOMNET_MAPS_URL = "https://maps.app.goo.gl/UNgfRNC2MFDieoE47";

export function bookingDetails(booking: BookingNotification) {
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Africa/Abidjan" }).format(booking.start);
  const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" });
  const hours = `${time.format(booking.start)} – ${time.format(booking.end)} (Abidjan)`;
  const duration = `${Math.round((booking.end.getTime() - booking.start.getTime()) / 60000)} minutes`;
  const rows: Array<[string, string]> = [
    ["Modalité du rendez-vous", "En présentiel (pas de visioconférence)"],
    ["Nom et prénom", booking.nom], ["E-mail", booking.email], ["Téléphone", booking.telephone],
    ["Formation souhaitée", booking.formation || "Non précisée"],
  ];
  return { date, hours, duration, rows };
}

export function bookingPdfFilename(booking: BookingNotification) {
  const name = booking.nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  return `Rendez-vous-${booking.start.toISOString().slice(0, 10)}-${name || "VOOMNET"}.pdf`;
}