"use server";

import { z } from "zod";
import { notifierAgence } from "@/lib/notifications";

const schema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom."),
  telephone: z.string().trim().min(8, "Indiquez un numéro joignable."),
  email: z.union([z.literal(""), z.email("E-mail invalide.")]),
  profil: z.enum(["employeur", "candidat", "autre"]),
  message: z.string().trim().min(10, "Votre message est un peu court.").max(2000),
});

export type EtatContact = { ok?: boolean; erreurs?: Record<string, string> };

export async function envoyerContact(_: EtatContact, fd: FormData): Promise<EtatContact> {
  const r = schema.safeParse(Object.fromEntries(fd));
  if (!r.success) {
    return { erreurs: Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])) };
  }
  const d = r.data;
  await notifierAgence(
    "SYSTEME",
    `Message de contact (${d.profil}) — ${d.nom}`,
    `${d.message}\n\nTél. : ${d.telephone}${d.email ? ` · ${d.email}` : ""}`,
  );
  return { ok: true };
}
