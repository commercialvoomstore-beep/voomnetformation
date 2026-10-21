import { FIELD_LABELS, candidatureFullName, formatCandidature, type Candidature } from "./candidature-format";

const NAVY = "#032b5f";
const GOLD = "#C9A44C";
const IVORY = "#FBFAF7";
const WHITE = "#ffffff";
const MUTED = "#6b7385";

// Outlook ignores web fonts, so each stack ends on a safe system font.
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "'Jost', 'Segoe UI', Helvetica, Arial, sans-serif";

const SECTIONS: Array<{ title: string; keys: string[] }> = [
  { title: "Identité", keys: ["nom", "prenoms", "sexe", "date_naissance", "lieu_naissance", "nationalite"] },
  { title: "Coordonnées", keys: ["email", "telephone", "telephone_secondaire", "adresse", "ville"] },
  { title: "Parcours", keys: ["niveau_etude", "specialisation"] },
];

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const phoneDigits = (value: string) => value.replace(/[^\d+]/g, "");

function renderValue(key: string, value: string) {
  const safe = escapeHtml(value);
  const linkStyle = `color:${NAVY};text-decoration:none;border-bottom:1px solid ${GOLD};`;
  if (key === "email") return `<a href="mailto:${safe}" style="${linkStyle}">${safe}</a>`;
  if (key === "telephone" || key === "telephone_secondaire") {
    return `<a href="tel:${escapeHtml(phoneDigits(value))}" style="${linkStyle}">${safe}</a>`;
  }
  return safe;
}

function renderSection(title: string, keys: string[], formatted: Record<string, string>) {
  const rows = keys.filter((key) => formatted[key]);
  if (rows.length === 0) return "";
  return `
  <tr><td style="padding:32px 48px 0 48px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="font-family:${SANS};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:600;padding-bottom:10px;border-bottom:1px solid ${GOLD};">${escapeHtml(title)}</td>
      </tr>
      ${rows
        .map(
          (key) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #ece7dc;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td width="42%" valign="top" style="font-family:${SANS};font-size:13px;color:${MUTED};padding-right:12px;">${escapeHtml(FIELD_LABELS[key] ?? key)}</td>
            <td valign="top" style="font-family:${SANS};font-size:15px;color:${NAVY};font-weight:500;">${renderValue(key, formatted[key] ?? "")}</td>
          </tr></table>
        </td>
      </tr>`,
        )
        .join("")}
    </table>
  </td></tr>`;
}

function renderButton(href: string, label: string, filled: boolean) {
  const bg = filled ? NAVY : WHITE;
  const color = filled ? IVORY : NAVY;
  const border = filled ? NAVY : GOLD;
  return `
  <td style="padding:0 6px 12px 6px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td bgcolor="${bg}" style="border:1px solid ${border};background:${bg};">
        <a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:600;color:${color};text-decoration:none;">${label}</a>
      </td>
    </tr></table>
  </td>`;
}

export function buildCandidatureEmail(data: Candidature, receivedAt = new Date()) {
  const formatted = formatCandidature(data);
  const fullName = candidatureFullName(formatted);
  const formation = formatted["specialisation"] ?? "Formation";
  const email = formatted["email"];
  const phone = formatted["telephone"];
  const whatsapp = phone ? phoneDigits(phone).replace(/^\+/, "") : "";

  const receivedLabel = receivedAt.toLocaleString("fr-FR", {
    timeZone: "Africa/Abidjan",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const replySubject = encodeURIComponent(`Votre candidature — ${formation} · VOOMNET Formation`);
  const buttons = [
    email ? renderButton(`mailto:${escapeHtml(email)}?subject=${replySubject}`, "Répondre", true) : "",
    phone ? renderButton(`tel:${escapeHtml(phoneDigits(phone))}`, "Appeler", false) : "",
    whatsapp ? renderButton(`https://wa.me/${escapeHtml(whatsapp)}`, "WhatsApp", false) : "",
  ].join("");

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${escapeHtml(`Nouvelle candidature · ${fullName}`)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  @media only screen and (max-width:620px) {
    .container { width:100% !important; }
    .px { padding-left:24px !important; padding-right:24px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${IVORY};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(`${fullName} souhaite rejoindre la formation ${formation}.`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${IVORY}" style="background:${IVORY};">
<tr><td align="center" style="padding:40px 12px;">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${WHITE};border:1px solid #ece7dc;">

    <tr><td bgcolor="${NAVY}" align="center" style="background:${NAVY};padding:36px 48px 30px 48px;">
      <div style="font-family:${SERIF};font-size:30px;letter-spacing:8px;color:${WHITE};font-weight:600;">VOOMNET</div>
      <div style="font-family:${SANS};font-size:11px;letter-spacing:6px;color:${GOLD};text-transform:uppercase;padding-top:6px;">Formation</div>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:18px auto 0 auto;"><tr>
        <td width="48" style="border-top:1px solid ${GOLD};font-size:0;line-height:0;">&nbsp;</td>
      </tr></table>
      <div style="font-family:${SANS};font-size:10px;letter-spacing:3px;color:${IVORY};text-transform:uppercase;padding-top:14px;opacity:0.8;">Hôtellerie · Restauration · Tourisme</div>
    </td></tr>

    <tr><td class="px" align="center" style="padding:44px 48px 8px 48px;">
      <div style="font-family:${SANS};font-size:11px;letter-spacing:4px;text-transform:uppercase;color:${GOLD};font-weight:600;">Nouvelle candidature</div>
      <h1 style="margin:14px 0 0 0;font-family:${SERIF};font-size:40px;line-height:1.15;color:${NAVY};font-weight:600;">${escapeHtml(fullName)}</h1>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:20px auto 0 auto;"><tr>
        <td style="border:1px solid ${GOLD};padding:9px 22px;font-family:${SERIF};font-size:19px;font-style:italic;color:${NAVY};">${escapeHtml(formation)}</td>
      </tr></table>
      <div style="font-family:${SANS};font-size:13px;color:${MUTED};padding-top:18px;">Reçue le ${escapeHtml(receivedLabel)}</div>
    </td></tr>

    ${
      buttons
        ? `<tr><td align="center" style="padding:24px 42px 4px 42px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${buttons}</tr></table>
    </td></tr>`
        : ""
    }

    ${SECTIONS.map((section) => renderSection(section.title, section.keys, formatted)).join("")}

    <tr><td style="padding:44px 48px 0 48px;"></td></tr>
    <tr><td bgcolor="${IVORY}" align="center" style="background:${IVORY};border-top:1px solid #ece7dc;padding:28px 48px;">
      <div style="font-family:${SERIF};font-size:16px;font-style:italic;color:${NAVY};">L&apos;excellence au service de l&apos;hospitalité</div>
      <div style="font-family:${SANS};font-size:12px;line-height:1.6;color:${MUTED};padding-top:10px;">
        Message envoyé automatiquement depuis le formulaire de candidature de
        <a href="https://www.voomnetformation.ci" style="color:${NAVY};text-decoration:none;border-bottom:1px solid ${GOLD};">voomnetformation.ci</a>.<br>
        Cocody Angré 9ème tranche star 14 – lot 320 ilot 15 · 01 BP Abidjan 01, 12797 ·
        <a href="https://maps.app.goo.gl/UNgfRNC2MFDieoE47" style="color:${NAVY};text-decoration:none;border-bottom:1px solid ${GOLD};">Itinéraire Google Maps</a>.<br>
        Répondez directement à cet email pour écrire au candidat.
      </div>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    "VOOMNET FORMATION — Nouvelle candidature",
    "",
    `${fullName} — ${formation}`,
    `Reçue le ${receivedLabel}`,
    "",
    ...SECTIONS.flatMap((section) => {
      const rows = section.keys.filter((key) => formatted[key]);
      if (rows.length === 0) return [];
      return [section.title.toUpperCase(), ...rows.map((key) => `${FIELD_LABELS[key]} : ${formatted[key]}`), ""];
    }),
    "Répondez directement à cet email pour écrire au candidat.",
  ].join("\n");

  return { html, text, formatted };
}
