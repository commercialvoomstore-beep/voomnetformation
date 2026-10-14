import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { buildCandidatureEmail } from "./candidature-email";
import { candidatureSubject } from "./candidature-format";

const CONTACT_MAILBOX = "contact@voomnetformation.ci";

const optional = (max: number) => z.string().trim().max(max).nullable().optional();

const candidatureSchema = z.object({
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

/**
 * Sends the designed candidature email from contact@voomnetformation.ci via
 * Microsoft 365. Never throws: the caller falls back to Web3Forms when
 * `sent` is false (e.g. while SMTP AUTH is still disabled on the mailbox).
 */
export const sendCandidatureEmail = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => candidatureSchema.parse(input))
  .handler(async ({ data }) => {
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

      const { html, text, formatted } = buildCandidatureEmail(data);
      await transporter.sendMail({
        from: { name: "VOOMNET Formation · Candidatures", address: user },
        to: CONTACT_MAILBOX,
        replyTo: formatted["email"] ? { name: formatted["prenoms"] ?? "", address: formatted["email"] } : undefined,
        subject: candidatureSubject(formatted),
        text,
        html,
      });
      return { sent: true as const };
    } catch (error) {
      console.error("[mail] Microsoft 365 send failed:", error instanceof Error ? error.message : error);
      return { sent: false as const };
    }
  });
