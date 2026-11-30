import "server-only";
import type { TypeNotification } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Crée une notification en base et « envoie » l'e-mail correspondant.
 * V1 : l'e-mail est seulement écrit dans les logs du serveur.
 * Pour brancher un vrai fournisseur, remplacer `envoyerEmail`.
 */
export async function notifier(
  userId: string,
  type: TypeNotification,
  titre: string,
  contenu: string,
  lien?: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  const envoye = user?.email ? await envoyerEmail(user.email, titre, contenu, lien) : false;
  return prisma.notification.create({ data: { userId, type, titre, contenu, lien, emailEnvoye: envoye } });
}

/** Notifie tous les membres de l'agence (admins et conseillers). */
export async function notifierAgence(type: TypeNotification, titre: string, contenu: string, lien?: string) {
  const agence = await prisma.user.findMany({ where: { role: { in: ["ADMIN", "CONSEILLER"] }, statut: "ACTIF" }, select: { id: true } });
  await Promise.all(agence.map((a) => notifier(a.id, type, titre, contenu, lien)));
}

async function envoyerEmail(destinataire: string, sujet: string, corps: string, lien?: string) {
  console.info(
    `\n📧 [e-mail simulé] À : ${destinataire}\n   Sujet : ${sujet}\n   ${corps}${lien ? `\n   Lien : ${process.env.NEXTAUTH_URL ?? ""}${lien}` : ""}\n`,
  );
  return true;
}
