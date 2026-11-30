import "server-only";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";

const DUREE_MIN = 15;
const MAX_TENTATIVES = 5;

/** Génère un code à 6 chiffres. V1 : pas d'envoi SMS, le code est écrit dans les logs. */
export async function envoyerCode(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await prisma.codeVerification.updateMany({ where: { userId, utiliseAt: null }, data: { utiliseAt: new Date() } });
  await prisma.codeVerification.create({
    data: {
      userId,
      canal: user.telephone ? "SMS" : "EMAIL",
      codeHash: await bcrypt.hash(code, 8),
      expireAt: new Date(Date.now() + DUREE_MIN * 60_000),
    },
  });
  console.info(`\n🔐 [SMS simulé] Code de vérification pour ${user.telephone ?? user.email} : ${code}\n`);
  return process.env.NODE_ENV !== "production" ? code : null;
}

export type ResultatCode = "OK" | "INVALIDE" | "EXPIRE" | "TROP_DE_TENTATIVES";

export async function verifierCode(userId: string, saisie: string): Promise<ResultatCode> {
  const c = await prisma.codeVerification.findFirst({
    where: { userId, utiliseAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!c || c.expireAt < new Date()) return "EXPIRE";
  if (c.tentatives >= MAX_TENTATIVES) return "TROP_DE_TENTATIVES";
  if (!(await bcrypt.compare(saisie.trim(), c.codeHash))) {
    await prisma.codeVerification.update({ where: { id: c.id }, data: { tentatives: { increment: 1 } } });
    return "INVALIDE";
  }
  const maintenant = new Date();
  await prisma.$transaction([
    prisma.codeVerification.update({ where: { id: c.id }, data: { utiliseAt: maintenant } }),
    prisma.user.update({
      where: { id: userId },
      data: { statut: "ACTIF", ...(c.canal === "SMS" ? { telephoneVerifie: maintenant } : { emailVerifie: maintenant }) },
    }),
  ]);
  return "OK";
}
