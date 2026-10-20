import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { neonSql } from "./neon.server";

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

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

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

async function sendMail(token: string, to: string, subject: string, html: string, replyTo?: { address: string; name: string }) {
  const r = await fetch("https://graph.microsoft.com/v1.0/users/contact%40voomnetformation.ci/sendMail", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        subject,
        body: { contentType: "HTML", content: html },
        toRecipients: [{ emailAddress: { address: to } }],
        ...(replyTo ? { replyTo: [{ emailAddress: replyTo }] } : {}),
      },
      saveToSentItems: true,
    }),
  });
  return r.status === 202;
}

const wrap = (title: string, inner: string) => `<table width="100%" cellpadding="0" cellspacing="0" style="background:#f2f5f8;font-family:Arial,sans-serif"><tr><td align="center" style="padding:24px"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px"><tr><td style="background:#032b5f;color:#ffffff;padding:20px 28px;font-size:20px;font-weight:bold">VOOMNET FORMATION<div style="color:#C9A44C;font-size:12px;font-weight:normal;margin-top:4px">${title}</div></td></tr><tr><td style="padding:24px 28px;color:#1f2937;font-size:14px;line-height:1.6">${inner}</td></tr></table></td></tr></table>`;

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
        const rows: Array<[string, string]> = [
          ["Nom", data.nom], ["E-mail", data.email], ["Téléphone", data.telephone], ["Pays", data.pays],
          ["Domaine", data.domaine], ["Mode", data.mode], ["Expérience", data.experience != null ? `${data.experience} an(s)` : "—"],
          ["Diplômes", data.diplomes || "—"], ["Disponibilités", data.disponibilite || "—"], ["CV / LinkedIn", data.lien_cv || "—"],
          ["Présentation", data.presentation || "—"],
        ];
        const table = `<table width="100%" cellpadding="6" style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="color:#596579;width:140px;border-bottom:1px solid #dde4ec;vertical-align:top">${k}</td><td style="border-bottom:1px solid #dde4ec;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}</table>`;
        await sendMail(token, "contact@voomnetformation.ci", `Nouvelle candidature formateur — ${data.nom}`, wrap("Nouvelle candidature formateur", table), { address: data.email, name: data.nom });
        await sendMail(token, data.email, "Votre candidature formateur — VOOMNET FORMATION",
          wrap("Candidature reçue", `<p>Bonjour ${esc(data.nom)},</p><p>Merci pour votre candidature comme formateur en <b>${esc(data.domaine)}</b>. Notre équipe l'examine et revient vers vous rapidement.</p><p>L'équipe VOOMNET FORMATION</p>`));
      }
    } catch {
      console.error("[formateur] Email notification failed");
    }
    return { ok: true as const };
  });
