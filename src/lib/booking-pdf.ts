import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import logoDataUrl from "../assets/logo-voomnet-pdf.png?inline";
import { bookingDetails, bookingTheme, VOOMNET_ADDRESS, type BookingNotification } from "./booking-document";

const color = (hex: string) => rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
// Same WinAnsi font convention as the existing candidature PDF, including French accents.
const printable = (s: string) => Array.from(s.normalize("NFC")).map(ch => /[\x20-\x7e\xa0-\xff€ŒœŸ–—’‘“”]/.test(ch) ? ch : /\s/.test(ch) ? " " : "?").join("");

export async function buildBookingPdf(booking: BookingNotification): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Rendez-vous — ${printable(booking.nom)}`);
  pdf.setAuthor("VOOMNET FORMATION");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await pdf.embedPng(Buffer.from(logoDataUrl.split(",")[1] ?? "", "base64"));
  const c = { navy: color(bookingTheme.navy), gold: color(bookingTheme.gold), muted: color(bookingTheme.muted) };
  let page = pdf.addPage([595.28, 841.89]);
  let y = 0;
  let count = 0;
  const header = () => {
    count++;
    page.drawImage(logo, { x: 44, y: 755, width: 175, height: 175 * logo.height / logo.width });
    page.drawText("RÉCAPITULATIF DE RENDEZ-VOUS", { x: 290, y: 787, size: 10, font: bold, color: c.navy });
    page.drawRectangle({ x: 44, y: 741, width: 507, height: 3, color: c.gold });
    page.drawText("VOOMNET FORMATION · contact@voomnetformation.ci", { x: 44, y: 31, size: 8, font: regular, color: c.muted });
    page.drawText(printable(VOOMNET_ADDRESS), { x: 44, y: 20, size: 8, font: regular, color: c.muted });
    page.drawText(`Page ${count}`, { x: 516, y: 31, size: 8, font: regular, color: c.muted });
    y = 712;
  };
  header();
  const line = (text: string, size = 11, heavy = false) => {
    if (y < 70) { page = pdf.addPage([595.28, 841.89]); header(); }
    page.drawText(text, { x: 44, y, size, font: heavy ? bold : regular, color: heavy ? c.navy : c.muted });
    y -= size + 7;
  };
  const wrap = (value: string, size = 11, heavy = false) => {
    const font = heavy ? bold : regular;
    for (const paragraph of value.split(/\r?\n/)) {
      let current = "";
      for (const word of printable(paragraph).split(/\s+/)) {
        const candidate = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) <= 507) { current = candidate; continue; }
        if (current) { line(current, size, heavy); current = ""; }
        for (const char of word) {
          if (font.widthOfTextAtSize(current + char, size) > 507) { line(current, size, heavy); current = ""; }
          current += char;
        }
      }
      line(current, size, heavy);
    }
  };
  const details = bookingDetails(booking);
  wrap("Réservation confirmée", 24, true);
  y -= 12;
  wrap(details.date, 17, true);
  wrap(details.hours, 15, true);
  wrap(`Durée : ${details.duration}`);
  y -= 20;
  wrap("Votre interlocuteur", 16, true);
  for (const [label, value] of details.rows) { y -= 9; wrap(label, 9); wrap(value, 12, true); }
  if (booking.message) { y -= 24; wrap("Remarques", 16, true); wrap(booking.message); }
  y -= 24;
  wrap("Référence Microsoft Bookings", 9, true);
  wrap(booking.bookingId || "", 8);
  return pdf.save();
}