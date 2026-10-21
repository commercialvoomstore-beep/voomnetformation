import { PDFDocument, StandardFonts, rgb, setCharacterSpacing, type PDFFont, type PDFPage } from "pdf-lib";
import logoDataUrl from "../assets/logo-voomnet-pdf.png?inline";
import { FIELD_LABELS, candidatureFullName, formatCandidature, type Candidature } from "./candidature-format";

const NAVY = rgb(3 / 255, 43 / 255, 95 / 255);
const GOLD = rgb(201 / 255, 164 / 255, 76 / 255);
const IVORY = rgb(251 / 255, 250 / 255, 247 / 255);
const LINE = rgb(236 / 255, 231 / 255, 220 / 255);
const MUTED = rgb(107 / 255, 115 / 255, 133 / 255);
const WHITE = rgb(1, 1, 1);

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;

const SECTIONS: Array<{ title: string; keys: string[] }> = [
  { title: "Identité", keys: ["nom", "prenoms", "sexe", "date_naissance", "lieu_naissance", "nationalite"] },
  { title: "Coordonnées", keys: ["email", "telephone", "telephone_secondaire", "adresse", "ville"] },
  { title: "Parcours", keys: ["niveau_etude", "specialisation"] },
];

// Standard PDF fonts only cover WinAnsi (Latin-1 + a few typographic signs).
const WIN_ANSI_EXTRAS = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
const toWinAnsi = (value: string) =>
  Array.from(value.normalize("NFC"))
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRAS.has(char)) return char;
      if (code === 0x2009 || code === 0x202f) return " ";
      return "?";
    })
    .join("");

type Fonts = { serif: PDFFont; serifBold: PDFFont; serifItalic: PDFFont; sans: PDFFont; sansBold: PDFFont };

function textWidth(text: string, font: PDFFont, size: number, spacing = 0) {
  return font.widthOfTextAtSize(text, size) + spacing * Math.max(text.length - 1, 0);
}

function drawSpaced(page: PDFPage, text: string, opts: { x: number; y: number; font: PDFFont; size: number; color: ReturnType<typeof rgb>; spacing: number }) {
  page.pushOperators(setCharacterSpacing(opts.spacing));
  page.drawText(text, { x: opts.x, y: opts.y, font: opts.font, size: opts.size, color: opts.color });
  page.pushOperators(setCharacterSpacing(0));
}

function drawCentered(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color: ReturnType<typeof rgb>, spacing = 0) {
  const x = (PAGE_W - textWidth(text, font, size, spacing)) / 2;
  drawSpaced(page, text, { x, y, font, size, color, spacing });
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function drawHeader(page: PDFPage, fonts: Fonts, logo: Awaited<ReturnType<PDFDocument["embedPng"]>>, receivedLabel: string) {
  const logoW = 190;
  const logoH = (logo.height / logo.width) * logoW;
  const top = PAGE_H - 36;
  // The logo has a white background, so the header band is white rather than ivory.
  page.drawRectangle({ x: 0, y: top - logoH - 14, width: PAGE_W, height: PAGE_H - (top - logoH - 14), color: WHITE });
  page.drawImage(logo, { x: MARGIN - 6, y: top - logoH, width: logoW, height: logoH });

  const right = PAGE_W - MARGIN;
  const title = "FICHE DE CANDIDATURE";
  drawSpaced(page, title, {
    x: right - textWidth(title, fonts.sansBold, 9, 2),
    y: top - 26,
    font: fonts.sansBold,
    size: 9,
    color: NAVY,
    spacing: 2,
  });
  const date = toWinAnsi(receivedLabel);
  page.drawText(date, { x: right - fonts.sans.widthOfTextAtSize(date, 8.5), y: top - 42, font: fonts.sans, size: 8.5, color: MUTED });

  const bandTop = top - logoH - 14;
  page.drawRectangle({ x: 0, y: bandTop - 2, width: PAGE_W, height: 2, color: GOLD });
  page.drawRectangle({ x: 0, y: bandTop - 30, width: PAGE_W, height: 28, color: NAVY });
  drawCentered(page, "HÔTELLERIE  ·  RESTAURATION  ·  TOURISME", bandTop - 19.5, fonts.sansBold, 8, WHITE, 2.4);
  return bandTop - 30;
}

function drawFooter(page: PDFPage, fonts: Fonts) {
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: 44, color: NAVY });
  page.drawRectangle({ x: 0, y: 44, width: PAGE_W, height: 1.5, color: GOLD });
  drawCentered(page, "VOOMNET FORMATION", 25, fonts.serifBold, 10, WHITE, 3);
  drawCentered(page, "contact@voomnetformation.ci  ·  voomnetformation.ci  ·  Cocody Angré 9ème tranche star 14 – lot 320 ilot 15, 01 BP Abidjan 01, 12797", 12, fonts.sans, 7, GOLD, 0.6);
}

/** A4 candidature sheet matching the notification email's navy / gold design. */
export async function buildCandidaturePdf(data: Candidature, receivedAt = new Date()): Promise<Uint8Array> {
  const formatted = formatCandidature(data);
  const fullName = toWinAnsi(candidatureFullName(formatted));
  const formation = toWinAnsi(formatted["specialisation"] ?? "Formation");
  const receivedLabel = receivedAt.toLocaleString("fr-FR", {
    timeZone: "Africa/Abidjan",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Candidature - ${fullName}`);
  pdf.setAuthor("VOOMNET Formation");
  pdf.setSubject(`Candidature ${formation}`);
  pdf.setCreator("voomnetformation.ci");

  const fonts: Fonts = {
    serif: await pdf.embedFont(StandardFonts.TimesRoman),
    serifBold: await pdf.embedFont(StandardFonts.TimesRomanBold),
    serifItalic: await pdf.embedFont(StandardFonts.TimesRomanItalic),
    sans: await pdf.embedFont(StandardFonts.Helvetica),
    sansBold: await pdf.embedFont(StandardFonts.HelveticaBold),
  };
  const logo = await pdf.embedPng(Buffer.from(logoDataUrl.split(",")[1] ?? "", "base64"));

  const page = pdf.addPage([PAGE_W, PAGE_H]);
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: IVORY });
  let y = drawHeader(page, fonts, logo, `Reçue le ${receivedLabel}`) - 40;

  drawCentered(page, "NOUVELLE CANDIDATURE", y, fonts.sansBold, 8.5, GOLD, 3);
  y -= 34;
  for (const line of wrap(fullName, fonts.serifBold, 26, PAGE_W - MARGIN * 2)) {
    drawCentered(page, line, y, fonts.serifBold, 26, NAVY);
    y -= 30;
  }

  const boxW = Math.min(fonts.serifItalic.widthOfTextAtSize(formation, 15) + 40, PAGE_W - MARGIN * 2);
  page.drawRectangle({ x: (PAGE_W - boxW) / 2, y: y - 12, width: boxW, height: 30, borderColor: GOLD, borderWidth: 1, color: rgb(1, 1, 1) });
  drawCentered(page, formation, y - 1, fonts.serifItalic, 15, NAVY);
  y -= 48;

  const labelW = 150;
  const valueX = MARGIN + labelW;
  const valueW = PAGE_W - MARGIN - valueX;
  for (const section of SECTIONS) {
    const keys = section.keys.filter((key) => formatted[key]);
    if (!keys.length) continue;
    y -= 14;
    drawSpaced(page, toWinAnsi(section.title.toLocaleUpperCase("fr-FR")), { x: MARGIN, y, font: fonts.sansBold, size: 8.5, color: GOLD, spacing: 2.6 });
    y -= 8;
    page.drawRectangle({ x: MARGIN, y, width: PAGE_W - MARGIN * 2, height: 1, color: GOLD });
    y -= 4;
    for (const key of keys) {
      const lines = wrap(toWinAnsi(formatted[key] ?? ""), fonts.serif, 11.5, valueW);
      const rowH = Math.max(lines.length * 14, 14) + 12;
      page.drawText(toWinAnsi(FIELD_LABELS[key] ?? key), { x: MARGIN, y: y - 16, font: fonts.sans, size: 9, color: MUTED });
      lines.forEach((line, i) => page.drawText(line, { x: valueX, y: y - 16 - i * 14, font: fonts.serif, size: 11.5, color: NAVY }));
      y -= rowH;
      page.drawRectangle({ x: MARGIN, y: y + 2, width: PAGE_W - MARGIN * 2, height: 0.6, color: LINE });
    }
    y -= 6;
  }

  drawFooter(page, fonts);
  return pdf.save();
}

export const candidaturePdfFilename = (data: Candidature) => {
  const name = candidatureFullName(formatCandidature(data))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `Candidature-${name || "VOOMNET"}.pdf`;
};
