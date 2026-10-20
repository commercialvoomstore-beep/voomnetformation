import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { neonSql } from "./neon.server";
import { buildFormateurCandidateEmail, buildFormateurPdf, buildFormateurTeamEmail, formateurPdfFilename, LOGO_CID, logoBase64 } from "./formateur-documents";

export const FORMATEUR_PAYS = ["Côte d'Ivoire", "Bénin", "Burkina Faso", "Cap-Vert", "Gambie", "Ghana", "Guinée", "Guinée-Bissau", "Libéria", "Mali", "Mauritanie", "Niger", "Nigeria", "Sénégal", "Sierra Leone", "Togo"] as const;
export const FORMATEUR_DOMAINES = ["Hébergement", "Restauration", "Barman", "Réception / Réservation", "Langues & Communication", "Management"] as const;
export const FORMATEUR_MODES = ["Présentiel", "Distanciel", "Les deux"] as const;

const schema = z.object({
  nom: z.string().trim().min(2).max(120),
  telephone: z.string().trim().min(6).max(30),
  email: z.string().trim().email().max(255),
  pays: z.enum(FORMATEUR_PAYS),
  domaine: z.enum(FORMATEUR_DOMAINES),
  mode: z.enum(FORMATEUR_MODES),
  experience: z.coerce.number().int().min(0).max(60).optional().nullable(),
  diplomes: z.string().trim().max(1000).optional().default(""),
  disponibilite: z.string().trim().max(300).optional().default(""),
  lien_cv: z.string().trim().max(500).refine((v) => !v || v.startsWith("https://"), "https").optional().default(""),
  presentation: z.string().trim().max(1500).optional().default(""),
  consentement: z.literal(true),
  website: z.string().optional().default(""), // honeypot
});

// esc kept for future plain-text use
const _esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function graphToken() {
  const tenant = process.env["M365_TENANT_ID"], id = process.env["M365_CLIENT_ID"], secret = process.env["M365_CLIENT_SECRET"];
  if (!tenant || !id || !secret) return null;
  const r = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
  });
  return r.ok ? ((await r.json()) as { access_token: string }).access_token : null;
}

type Attachment = { name: string; contentType: string; contentBytes: string; isInline?: boolean; contentId?: string };

async function sendMail(token: string, to: string, subject: string, html: string, attachments: Attachment[], replyTo?: { address: string; name: string }) {
  const r = await fetch("https://graph.microsoft.com/v1.0/users/contact%40voomnetformation.ci/sendMail", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        subject,
        body: { contentType: "HTML", content: html },
        attachments: attachments.map((x) => ({ "@odata.type": "#microsoft.graph.fileAttachment", ...x })),
        toRecipients: [{ emailAddress: { address: to } }],
        ...(replyTo ? { replyTo: [{ emailAddress: replyTo }] } : {}),
      },
      saveToSentItems: true,
    }),
  });
  if (r.status !== 202) console.error("[formateur] Graph sendMail rejected:", r.status);
  return r.status === 202;
}

export const envoyerCandidatureFormateur = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const }; // bot: pretend success
    try {
      await neonSql(
        `INSERT INTO candidatures_formateurs (nom, email, telephone, pays, domaine, mode_formation, annees_experience, diplomes, disponibilite, lien_cv, presentation)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [data.nom, data.email, data.telephone, data.pays, data.domaine, data.mode, data.experience ?? null,
          data.diplomes || null, data.disponibilite || null, data.lien_cv || null, data.presentation || null],
      );
    } catch (e) {
      console.error("[formateur] Neon save error:", e instanceof Error ? e.message : e);
      return { ok: false as const, error: "Enregistrement impossible pour le moment. Réessayez plus tard." };
    }
    // Email failure never cancels the saved application.
    try {
      const token = await graphToken();
      if (token) {
        const app = { ...data, experience: data.experience ?? null, receivedAt: new Date() };
        const pdf = await buildFormateurPdf(app);
        const files: Attachment[] = [
          { name: "logo-voomnet.png", contentType: "image/png", contentBytes: logoBase64(), isInline: true, contentId: LOGO_CID },
          { name: formateurPdfFilename(app), contentType: "application/pdf", contentBytes: Buffer.from(pdf).toString("base64") },
        ];
        await sendMail(token, "contact@voomnetformation.ci", `Nouvelle candidature formateur — ${data.nom}`, buildFormateurTeamEmail(app), files, { address: data.email, name: data.nom });
        await sendMail(token, data.email, "Votre candidature formateur — VOOMNET FORMATION", buildFormateurCandidateEmail(app), files);
      }
    } catch {
      console.error("[formateur] Email notification failed");
    }
    return { ok: true as const };
  });
