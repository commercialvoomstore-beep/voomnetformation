"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { envoyerCode, verifierCode } from "@/lib/verification";

export type EtatVerification = { erreur?: string; renvoye?: boolean; codeDev?: string | null };

const MESSAGES = {
  INVALIDE: "Code incorrect. Vérifiez et réessayez.",
  EXPIRE: "Ce code a expiré. Demandez-en un nouveau.",
  TROP_DE_TENTATIVES: "Trop de tentatives. Demandez un nouveau code.",
} as const;

export async function validerCode(_: EtatVerification, fd: FormData): Promise<EtatVerification> {
  const userId = String(fd.get("u") ?? "");
  if (fd.get("renvoyer")) {
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { statut: true } });
    if (!u || u.statut !== "EN_ATTENTE") return { erreur: "Compte introuvable ou déjà vérifié." };
    return { renvoye: true, codeDev: await envoyerCode(userId) };
  }
  const code = String(fd.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { erreur: "Le code comporte 6 chiffres." };
  const r = await verifierCode(userId, code);
  if (r !== "OK") return { erreur: MESSAGES[r] };
  redirect("/connexion?verifie=1");
}
