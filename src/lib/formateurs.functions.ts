"use server";

import { z } from "zod";
import { neonSql } from "./neon.server";
import {
  FORMATEUR_PAYS,
  FORMATEUR_DOMAINES,
  FORMATEUR_MODES,
  MAX_FILE_BYTES,
} from "./formateur-options";
import {
  buildFormateurCandidateEmail,
  buildFormateurPdf,
  buildFormateurTeamEmail,
  formateurPdfFilename,
  LOGO_CID,
  logoBase64,
} from "./formateur-documents";

const fileSchema = (types: string[]) =>
  z
    .object({
      name: z.string().trim().min(1).max(200),
      type: z.string().refine((t) => types.includes(t), "type"),
      base64: z
        .string()
        .max(Math.ceil(MAX_FILE_BYTES / 3) * 4 + 4)
        .regex(/^[A-Za-z0-9+/=]+$/),
    })
    .nullable()
    .optional()
    .default(null);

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
  lien_cv: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || v.startsWith("https://"), "https")
    .optional()
    .default(""),
  portfolio_url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || v.startsWith("https://"), "https")
    .optional()
    .default(""),
  presentation: z.string().trim().max(1500).optional().default(""),
  consentement: z.literal(true),
  cv: fileSchema([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]),
  portfolio: fileSchema([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
  ]),
  website: z.string().optional().default(""), // honeypot
});

async function graphToken() {
  const tenant = process.env["M365_TENANT_ID"],
    id = process.env["M365_CLIENT_ID"],
    secret = process.env["M365_CLIENT_SECRET"];
  if (!tenant || !id || !secret) return null;
  const r = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      scope: "https://graph.microsoft.com/.default",
      grant_type: "client_credentials",
    }),
  });
  return r.ok ? ((await r.json()) as { access_token: string }).access_token : null;
}

type Attachment = {
  name: string;
  contentType: string;
  contentBytes: string;
  isInline?: boolean;
  contentId?: string;
};

async function sendMail(
  token: string,
  to: string,
  subject: string,
  html: string,
  attachments: Attachment[],
  replyTo?: { address: string; name: string },
) {
  const r = await fetch(
    "https://graph.microsoft.com/v1.0/users/contact%40voomnetformation.ci/sendMail",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject,
          body: { contentType: "HTML", content: html },
          attachments: attachments.map((x) => ({
            "@odata.type": "#microsoft.graph.fileAttachment",
            ...x,
          })),
          toRecipients: [{ emailAddress: { address: to } }],
          ...(replyTo ? { replyTo: [{ emailAddress: replyTo }] } : {}),
        },
        saveToSentItems: true,
      }),
    },
  );
  if (r.status !== 202) console.error("[formateur] Graph sendMail rejected:", r.status);
  return r.status === 202;
}

export async function envoyerCandidatureFormateur({ data: input }: { data: unknown }) {
  const data = schema.parse(input);
  if (data.website) return { ok: true as const }; // bot: pretend success
  try {
    await neonSql(
      `INSERT INTO candidatures_formateurs (nom, email, telephone, pays, domaine, mode_formation, annees_experience, diplomes, disponibilite, lien_cv, presentation, cv_nom, cv_type, cv_fichier, portfolio_nom, portfolio_type, portfolio_fichier, portfolio_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,decode($14,'base64'),$15,$16,decode($17,'base64'),$18)`,
      [
        data.nom,
        data.email,
        data.telephone,
        data.pays,
        data.domaine,
        data.mode,
        data.experience ?? null,
        data.diplomes || null,
        data.disponibilite || null,
        data.lien_cv || null,
        data.presentation || null,
        data.cv?.name ?? null,
        data.cv?.type ?? null,
        data.cv?.base64 ?? null,
        data.portfolio?.name ?? null,
        data.portfolio?.type ?? null,
        data.portfolio?.base64 ?? null,
        data.portfolio_url || null,
      ],
    );
  } catch (e) {
    console.error("[formateur] Neon save error:", e instanceof Error ? e.message : e);
    return {
      ok: false as const,
      error: "Enregistrement impossible pour le moment. Réessayez plus tard.",
    };
  }
  // Email failure never cancels the saved application.
  try {
    const token = await graphToken();
    if (token) {
      const app = {
        ...data,
        experience: data.experience ?? null,
        receivedAt: new Date(),
        cvFile: data.cv?.name ?? "",
        portfolioFile: data.portfolio?.name ?? "",
        portfolioUrl: data.portfolio_url ?? "",
      };
      const uploads: Attachment[] = [data.cv, data.portfolio]
        .filter((f) => !!f)
        .map((f) => ({ name: f!.name, contentType: f!.type, contentBytes: f!.base64 }));
      const pdf = await buildFormateurPdf(app);
      const files: Attachment[] = [
        {
          name: "logo-voomnet.png",
          contentType: "image/png",
          contentBytes: logoBase64(),
          isInline: true,
          contentId: LOGO_CID,
        },
        {
          name: formateurPdfFilename(app),
          contentType: "application/pdf",
          contentBytes: Buffer.from(pdf).toString("base64"),
        },
      ];
      await sendMail(
        token,
        "contact@voomnetformation.ci",
        `Nouvelle candidature formateur — ${data.nom}`,
        buildFormateurTeamEmail(app),
        [...files, ...uploads],
        { address: data.email, name: data.nom },
      );
      await sendMail(
        token,
        data.email,
        "Votre candidature formateur — VOOMNET FORMATION",
        buildFormateurCandidateEmail(app),
        files,
      );
    }
  } catch {
    console.error("[formateur] Email notification failed");
  }
  return { ok: true as const };
}
