import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { buildCandidatureEmail } from "./candidature-email";
import { candidatureSubject } from "./candidature-format";
import { buildCandidaturePdf, candidaturePdfFilename } from "./candidature-pdf";

const CONTACT_MAILBOX = "contact@voomnetformation.ci";

const optional = (max: number) => z.string().trim().max(max).nullable().optional();

export const candidatureSchema = z.object({
  nom: z.string().trim().min(1).max(100),
  prenoms: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(255),
  telephone: z.string().trim().min(1).max(30),
  telephone_secondaire: optional(30),
  date_naissance: optional(20),
  lieu_naissance: optional(120),
  nationalite: optional(80),
  sexe: optional(10),
  adresse: optional(200),
  ville: optional(100),
  niveau_etude: optional(100),
  specialisation: z.string().trim().min(1).max(200),
});

type Attachment = { filename: string; content: Uint8Array };
type Built = ReturnType<typeof buildCandidatureEmail> & { attachment: Attachment | null };

async function buildAttachment(data: z.infer<typeof candidatureSchema>, receivedAt: Date): Promise<Attachment | null> {
  try {
    return { filename: candidaturePdfFilename(data), content: await buildCandidaturePdf(data, receivedAt) };
  } catch (error) {
    console.error("[mail] PDF generation failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

/**
 * Microsoft Graph with an Entra app (client credentials) is unaffected by MFA,
 * Security defaults and the SMTP AUTH Basic-auth retirement, unlike SMTP.
 */
async function sendViaGraph({ html, formatted, attachment }: Built): Promise<boolean> {
  const clientId = process.env["M365_CLIENT_ID"];
  const clientSecret = process.env["M365_CLIENT_SECRET"];
  const tenant = process.env["M365_TENANT_ID"] || "voomnetformation.ci";
  if (!clientId || !clientSecret) return false;

  const tokenRes = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      scope: "https://graph.microsoft.com/.default",
      grant_type: "client_credentials",
    }),
  });
  if (!tokenRes.ok) {
    console.error("[mail] Graph token failed:", tokenRes.status, await tokenRes.text());
    return false;
  }
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  const replyEmail = formatted["email"];
  const sendRes = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(CONTACT_MAILBOX)}/sendMail`, {
    method: "POST",
    headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        subject: candidatureSubject(formatted),
        body: { contentType: "HTML", content: html },
        toRecipients: [{ emailAddress: { address: CONTACT_MAILBOX } }],
        replyTo: replyEmail ? [{ emailAddress: { address: replyEmail, name: formatted["prenoms"] ?? "" } }] : [],
        attachments: attachment
          ? [
              {
                "@odata.type": "#microsoft.graph.fileAttachment",
                name: attachment.filename,
                contentType: "application/pdf",
                contentBytes: Buffer.from(attachment.content).toString("base64"),
              },
            ]
          : [],
      },
      saveToSentItems: false,
    }),
  });
  if (sendRes.status !== 202) {
    console.error("[mail] Graph sendMail failed:", sendRes.status, await sendRes.text());
    return false;
  }
  return true;
}

/**
 * Sends the designed candidature email to contact@voomnetformation.ci via
 * Microsoft Graph, then SMTP. Never throws: the caller falls back to Web3Forms
 * when `sent` is false.
 */
export const sendCandidatureEmail = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => candidatureSchema.parse(input))
  .handler(async ({ data }) => {
    const receivedAt = new Date();
    const built: Built = { ...buildCandidatureEmail(data, receivedAt), attachment: await buildAttachment(data, receivedAt) };
    try {
      if (await sendViaGraph(built)) return { sent: true as const };
    } catch (error) {
      console.error("[mail] Graph send error:", error instanceof Error ? error.message : error);
    }

    const user = process.env["M365_SMTP_USER"];
    const pass = process.env["M365_SMTP_PASSWORD"];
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

      const { html, text, formatted, attachment } = built;
      await transporter.sendMail({
        from: { name: "VOOMNET Formation · Candidatures", address: user },
        to: CONTACT_MAILBOX,
        replyTo: formatted["email"] ? { name: formatted["prenoms"] ?? "", address: formatted["email"] } : undefined,
        subject: candidatureSubject(formatted),
        text,
        html,
        attachments: attachment
          ? [{ filename: attachment.filename, content: Buffer.from(attachment.content), contentType: "application/pdf" }]
          : [],
      });
      return { sent: true as const };
    } catch (error) {
      console.error("[mail] Microsoft 365 send failed:", error instanceof Error ? error.message : error);
      return { sent: false as const };
    }
  });
