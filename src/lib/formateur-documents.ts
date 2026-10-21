// Shared rendering for trainer-application emails (Outlook-safe tables) and the archive PDF.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import logoDataUrl from "../assets/logo-voomnet-pdf.png?inline";
import { bookingTheme as c, VOOMNET_ADDRESS, VOOMNET_MAPS_URL } from "./booking-document";

export type FormateurApplication = {
  nom: string; email: string; telephone: string; pays: string; domaine: string; mode: string;
  experience: number | null; diplomes: string; disponibilite: string; lien_cv: string; portfolioUrl: string; presentation: string; cvFile?: string; portfolioFile?: string;
  receivedAt: Date;
};

export const LOGO_CID = "voomnet-logo";
export const logoBase64 = () => logoDataUrl.split(",")[1] ?? "";

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
const receivedLabel = (d: Date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Abidjan" }).format(d);

export function formateurRows(a: FormateurApplication): Array<[string, string]> {
  return [
    ["Nom et prénom", a.nom], ["E-mail", a.email], ["Téléphone / WhatsApp", a.telephone], ["Pays de résidence", a.pays],
    ["Domaine d'enseignement", a.domaine], ["Mode de formation", a.mode],
    ["Années d'expérience", a.experience != null ? `${a.experience} an${a.experience > 1 ? "s" : ""}` : "Non précisé"],
    ["Diplômes et certifications", a.diplomes || "Non précisé"], ["Disponibilités", a.disponibilite || "Non précisé"],
    ["CV / LinkedIn", a.lien_cv || "Non fourni"],
    ["Fichier CV", a.cvFile ? `${a.cvFile} (joint)` : "Non fourni"],
    ["Portfolio", a.portfolioFile ? `${a.portfolioFile} (joint)` : "Non fourni"],
    ["Lien portfolio", a.portfolioUrl || "Non fourni"],
  ];
}

export function formateurPdfFilename(a: FormateurApplication) {
  const name = a.nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  return `Candidature-formateur-${a.receivedAt.toISOString().slice(0, 10)}-${name || "candidat"}.pdf`;
}

const shell = (title: string, body: string) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${title}</title>
<style>@media(max-width:640px){.shell{width:100%!important}.inset{padding-left:22px!important;padding-right:22px!important}.half{display:block!important;width:100%!important}}</style></head>
<body style="margin:0;background:${c.background};font-family:Arial,'Segoe UI',sans-serif;color:${c.navy}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${c.background}"><tr><td align="center" style="padding:32px 10px">
<table class="shell" role="presentation" width="620" cellspacing="0" cellpadding="0" bgcolor="${c.paper}" style="width:620px;max-width:620px;border:1px solid ${c.line}">
<tr><td class="inset" align="left" style="padding:26px 40px 22px;background:${c.paper}"><img src="cid:${LOGO_CID}" width="190" alt="VOOMNET FORMATION" style="display:block;width:190px;max-width:60%;height:auto;border:0"></td></tr>
<tr><td style="height:4px;line-height:4px;font-size:0;background:${c.gold}">&nbsp;</td></tr>
${body}
<tr><td class="inset" bgcolor="${c.navy}" style="padding:24px 40px;color:#cfd8e6;font-size:12px;line-height:1.7">
<strong style="color:${c.paper};font-size:13px;letter-spacing:1px">VOOMNET FORMATION</strong><br>Institut d'excellence · Hôtellerie · Restauration · Tourisme<br>${VOOMNET_ADDRESS}<br>
<a href="${VOOMNET_MAPS_URL}" style="color:${c.gold};text-decoration:none">Itinéraire Google Maps</a> · Abidjan, Côte d'Ivoire · +225 05 01 69 02 02<br>
<a href="https://www.voomnetformation.ci" style="color:${c.gold};text-decoration:none">www.voomnetformation.ci</a> &nbsp;·&nbsp; <a href="mailto:contact@voomnetformation.ci" style="color:${c.gold};text-decoration:none">contact@voomnetformation.ci</a></td></tr>
</table></td></tr></table></body></html>`;

const hero = (eyebrow: string, title: string, text: string) => `<tr><td class="inset" style="padding:34px 40px 8px"><span style="display:inline-block;padding:5px 12px;background:${c.pale};color:${c.navy};font-size:11px;font-weight:bold;letter-spacing:1.5px">${eyebrow}</span>
<h1 style="margin:16px 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:${c.navy};font-weight:normal">${title}</h1>
<p style="margin:0;color:${c.muted};font-size:15px;line-height:1.65">${text}</p></td></tr>`;

const highlight = (a: FormateurApplication) => `<tr><td class="inset" style="padding:24px 40px 8px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${c.pale}" style="border-left:4px solid ${c.gold}"><tr>
<td class="half" width="50%" style="padding:18px 20px;vertical-align:top"><span style="color:${c.muted};font-size:11px;letter-spacing:1px">DOMAINE</span><br><strong style="display:block;margin-top:6px;font-size:18px;color:${c.navy}">${esc(a.domaine)}</strong></td>
<td class="half" width="50%" style="padding:18px 20px;vertical-align:top"><span style="color:${c.muted};font-size:11px;letter-spacing:1px">MODE · PAYS</span><br><strong style="display:block;margin-top:6px;font-size:18px;color:${c.navy}">${esc(a.mode)} · ${esc(a.pays)}</strong></td>
</tr></table></td></tr>`;

export function buildFormateurTeamEmail(a: FormateurApplication) {
  const rows = formateurRows(a).map(([k, v]) => {
    const value = (k === "CV / LinkedIn" || k === "Lien portfolio") && v.startsWith("https://") ? `<a href="${esc(v)}" style="color:${c.navy}">${esc(v)}</a>` : esc(v);
    return `<tr><td style="padding:13px 0;border-bottom:1px solid ${c.line}"><span style="color:${c.muted};font-size:11px;letter-spacing:.5px;text-transform:uppercase">${esc(k)}</span><span style="display:block;margin-top:4px;color:${c.navy};font-size:15px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word">${value}</span></td></tr>`;
  }).join("");
  return shell("Nouvelle candidature formateur", `${hero("NOUVELLE CANDIDATURE FORMATEUR", esc(a.nom), `souhaite rejoindre l'équipe pédagogique. Candidature reçue le ${esc(receivedLabel(a.receivedAt))}.`)}
${highlight(a)}
<tr><td class="inset" style="padding:22px 40px 0"><h2 style="margin:0 0 4px;font-size:17px;color:${c.navy}">Profil du candidat</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rows}</table></td></tr>
${a.presentation ? `<tr><td class="inset" style="padding:24px 40px 0"><h2 style="margin:0 0 10px;font-size:17px;color:${c.navy}">Présentation</h2><p style="margin:0;padding:16px 18px;background:${c.background};color:${c.navy};font-size:14px;line-height:1.7;overflow-wrap:anywhere">${esc(a.presentation).replace(/\n/g, "<br>")}</p></td></tr>` : ""}
<tr><td class="inset" style="padding:28px 40px 32px"><table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="${c.navy}" style="padding:14px 24px"><a href="mailto:${esc(a.email)}" style="color:${c.paper};font-size:14px;font-weight:bold;text-decoration:none">Répondre au candidat →</a></td></tr></table>
<p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:${c.muted}">La fiche de candidature au format PDF est jointe pour votre archivage.</p></td></tr>`);
}

export function buildFormateurCandidateEmail(a: FormateurApplication) {
  const step = (n: string, t: string, d: string) => `<tr><td width="44" style="padding:10px 0;vertical-align:top"><div style="width:30px;height:30px;line-height:30px;text-align:center;background:${c.gold};color:${c.navy};font-weight:bold;font-size:14px">${n}</div></td><td style="padding:10px 0;vertical-align:top"><strong style="color:${c.navy};font-size:15px">${t}</strong><br><span style="color:${c.muted};font-size:13px;line-height:1.6">${d}</span></td></tr>`;
  return shell("Votre candidature formateur", `${hero("CANDIDATURE BIEN REÇUE", `Merci, ${esc(a.nom)}`, "Nous avons bien reçu votre candidature pour rejoindre l'équipe pédagogique de VOOMNET FORMATION. Vous trouverez en pièce jointe le récapitulatif de votre dossier.")}
${highlight(a)}
<tr><td class="inset" style="padding:24px 40px 8px"><h2 style="margin:0 0 6px;font-size:17px;color:${c.navy}">Les prochaines étapes</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">
${step("1", "Étude de votre dossier", "Notre équipe examine votre parcours et vos compétences.")}
${step("2", "Premier échange", "Si votre profil correspond à nos besoins, nous vous contactons pour un entretien.")}
${step("3", "Intégration", "Les formateurs retenus rejoignent notre équipe pédagogique.")}
</table></td></tr>
<tr><td class="inset" style="padding:16px 40px 32px"><p style="margin:0;font-size:14px;line-height:1.7;color:${c.muted}">Une question ? Répondez simplement à cet e-mail.<br><br>Bien cordialement,<br><strong style="color:${c.navy}">L'équipe VOOMNET FORMATION</strong></p></td></tr>`);
}

const color = (hex: string) => rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
const printable = (s: string) => Array.from(s.normalize("NFC")).map((ch) => /[\x20-\x7e\xa0-\xff€ŒœŸ–—’‘“”]/.test(ch) ? ch : /\s/.test(ch) ? " " : "?").join("");

export async function buildFormateurPdf(a: FormateurApplication): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Candidature formateur — ${printable(a.nom)}`);
  pdf.setAuthor("VOOMNET FORMATION");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await pdf.embedPng(Buffer.from(logoBase64(), "base64"));
  const k = { navy: color(c.navy), gold: color(c.gold), muted: color(c.muted), pale: color(c.pale), line: color(c.line) };
  const W = 507, X = 44;
  let page = pdf.addPage([595.28, 841.89]);
  let y = 0, count = 0;
  const header = () => {
    count++;
    page.drawImage(logo, { x: X, y: 755, width: 175, height: 175 * logo.height / logo.width });
    page.drawText("CANDIDATURE FORMATEUR", { x: 551 - bold.widthOfTextAtSize("CANDIDATURE FORMATEUR", 10), y: 790, size: 10, font: bold, color: k.navy });
    const rec = printable(`Reçue le ${receivedLabel(a.receivedAt)}`);
    page.drawText(rec, { x: 551 - regular.widthOfTextAtSize(rec, 8), y: 776, size: 8, font: regular, color: k.muted });
    page.drawRectangle({ x: X, y: 741, width: W, height: 3, color: k.gold });
    page.drawText("VOOMNET FORMATION · contact@voomnetformation.ci · www.voomnetformation.ci", { x: X, y: 31, size: 8, font: regular, color: k.muted });
    page.drawText(printable(VOOMNET_ADDRESS), { x: X, y: 20, size: 8, font: regular, color: k.muted });
    page.drawText(`Page ${count}`, { x: 516, y: 31, size: 8, font: regular, color: k.muted });
    y = 712;
  };
  header();
  const ensure = (h: number) => { if (y - h < 60) { page = pdf.addPage([595.28, 841.89]); header(); } };
  const split = (text: string, size: number, font: typeof regular, width: number) => {
    const out: string[] = [];
    for (const para of printable(text).split(/\r?\n/)) {
      let cur = "";
      for (const word of para.split(/\s+/)) {
        const cand = cur ? `${cur} ${word}` : word;
        if (font.widthOfTextAtSize(cand, size) <= width) { cur = cand; continue; }
        if (cur) out.push(cur);
        cur = "";
        for (const ch of word) { if (font.widthOfTextAtSize(cur + ch, size) > width) { out.push(cur); cur = ""; } cur += ch; }
      }
      out.push(cur);
    }
    return out;
  };
  const text = (t: string, size: number, font = regular, col = k.muted, x = X, width = W) => {
    for (const l of split(t, size, font, width)) { ensure(size + 6); page.drawText(l, { x, y, size, font, color: col }); y -= size + 6; }
  };

  text(a.nom, 24, bold, k.navy);
  text("Candidature pour rejoindre l'équipe pédagogique", 11);
  y -= 14;
  ensure(64);
  page.drawRectangle({ x: X, y: y - 50, width: W, height: 60, color: k.pale });
  page.drawRectangle({ x: X, y: y - 50, width: 4, height: 60, color: k.gold });
  page.drawText("DOMAINE", { x: X + 18, y: y - 10, size: 8, font: regular, color: k.muted });
  page.drawText(printable(a.domaine), { x: X + 18, y: y - 30, size: 14, font: bold, color: k.navy });
  page.drawText("MODE · PAYS", { x: X + 270, y: y - 10, size: 8, font: regular, color: k.muted });
  page.drawText(printable(`${a.mode} · ${a.pays}`).slice(0, 40), { x: X + 270, y: y - 30, size: 14, font: bold, color: k.navy });
  y -= 80;
  text("Profil du candidat", 15, bold, k.navy);
  y -= 4;
  for (const [label, value] of formateurRows(a)) {
    ensure(36);
    text(label.toUpperCase(), 8);
    text(value, 11.5, bold, k.navy);
    page.drawRectangle({ x: X, y: y + 4, width: W, height: 0.6, color: k.line });
    y -= 8;
  }
  if (a.presentation) { y -= 12; text("Présentation", 15, bold, k.navy); y -= 2; text(a.presentation, 11); }
  return pdf.save();
}
