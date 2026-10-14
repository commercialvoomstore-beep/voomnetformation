import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const candidatureSchema = z.object({
  nom: z.string().trim().min(1).max(100),
  prenoms: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(255),
  telephone: z.string().trim().min(1).max(30),
  telephone_secondaire: z.string().trim().max(30).nullable().optional(),
  date_naissance: z.string().trim().max(20).nullable().optional(),
  lieu_naissance: z.string().trim().max(120).nullable().optional(),
  nationalite: z.string().trim().max(80).nullable().optional(),
  sexe: z.string().trim().max(10).nullable().optional(),
  adresse: z.string().trim().max(200).nullable().optional(),
  ville: z.string().trim().max(100).nullable().optional(),
  niveau_etude: z.string().trim().max(100).nullable().optional(),
  specialisation: z.string().trim().min(1).max(200),
});

type Candidature = z.infer<typeof candidatureSchema>;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const FIELD_LABELS: Array<[keyof Candidature, string]> = [
  ["nom", "Nom"],
  ["prenoms", "Prénoms"],
  ["sexe", "Sexe"],
  ["date_naissance", "Date de naissance"],
  ["lieu_naissance", "Lieu de naissance"],
  ["nationalite", "Nationalité"],
  ["adresse", "Adresse"],
  ["ville", "Ville"],
  ["email", "Email"],
  ["telephone", "Téléphone"],
  ["telephone_secondaire", "Téléphone secondaire"],
  ["niveau_etude", "Niveau d'étude"],
  ["specialisation", "Formation choisie"],
];

function buildMessage(data: Candidature) {
  const rows = FIELD_LABELS.filter(([key]) => data[key]);
  const text = rows.map(([key, label]) => `${label} : ${data[key]}`).join("\n");
  const html = `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows
    .map(
      ([key, label]) =>
        `<tr><td style="font-weight:bold;border-bottom:1px solid #eee">${escapeHtml(label)}</td><td style="border-bottom:1px solid #eee">${escapeHtml(String(data[key]))}</td></tr>`,
    )
    .join("")}</table>`;
  return { text, html };
}

/**
 * Sends the candidature notification to the contact mailbox through the
 * Microsoft 365 SMTP relay. It never throws: the database record is the source
 * of truth, so a mail failure must not make the visitor's submission fail.
 */
export const sendCandidatureEmail = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => candidatureSchema.parse(input))
  .handler(async ({ data }) => {
    const user = process.env.M365_SMTP_USER;
    const pass = process.env.M365_SMTP_PASSWORD;
    if (!user || !pass) {
      console.error("[mail] M365_SMTP_USER / M365_SMTP_PASSWORD are not configured");
      return { sent: false as const };
    }

    try {
      const { createTransport } = await import("nodemailer");
      const transporter = createTransport({
        host: "smtp.office365.com",
        port: 587,
        secure: false,
        requireTLS: true,
        auth: { user, pass },
      });
      const { text, html } = buildMessage(data);
      await transporter.sendMail({
        from: `"VOOMNET Formation" <${user}>`,
        to: "contact@voomnetformation.ci",
        replyTo: { name: `${data.prenoms} ${data.nom}`.replace(/["\r\n]/g, " "), address: data.email },
        subject: `Nouvelle candidature - ${data.nom} ${data.prenoms} (${data.specialisation})`.replace(/[\r\n]/g, " "),
        text,
        html,
      });
      return { sent: true as const };
    } catch (error) {
      console.error("[mail] SMTP send failed:", error instanceof Error ? error.message : error);
      return { sent: false as const };
    }
  });
