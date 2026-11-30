"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { whereOffrePublique } from "@/lib/offres";
import { recalculerCompletion } from "@/lib/candidat";
import { notifierAgence } from "@/lib/notifications";
import { RETIRABLE } from "@/lib/suivi";

/**
 * Candidature en un clic. Si le profil est incomplet, le candidat est
 * renvoyé vers l'étape manquante du profil ; il reviendra ensuite à l'offre.
 */
export async function postuler(offreId: string, fd?: FormData) {
  const u = await exigerRole("CANDIDAT");
  const offre = await prisma.demandePersonnel.findFirst({
    where: { id: offreId, ...whereOffrePublique },
    select: { id: true, intitule: true, reference: true, employeur: { select: { nomEtablissement: true } } },
  });
  if (!offre) redirect("/candidat/tableau-de-bord?erreur=offre");

  const deja = await prisma.candidature.findUnique({ where: { demandeId_candidatId: { demandeId: offreId, candidatId: u.id } } });
  if (deja && deja.statut !== "RETIREE") redirect(`/candidat/candidatures?deja=${deja.id}`);

  const completion = await recalculerCompletion(u.id);
  if (!completion.complet) redirect(`/candidat/profil?etape=${completion.premiereManquante}&postuler=${offreId}`);

  const message = String(fd?.get("message") ?? "").trim().slice(0, 1000) || null;
  const c = deja
    ? await prisma.candidature.update({ where: { id: deja.id }, data: { statut: "ENVOYEE", message, createdAt: new Date() } })
    : await prisma.candidature.create({ data: { demandeId: offreId, candidatId: u.id, message } });

  const cand = await prisma.candidat.findUniqueOrThrow({ where: { userId: u.id }, select: { prenom: true, nom: true } });
  await prisma.journalActivite.create({ data: { userId: u.id, action: "CANDIDATURE_ENVOYEE", cibleType: "DEMANDE", cibleId: offreId } });
  await notifierAgence(
    "CANDIDATURE_MISE_A_JOUR",
    "Nouvelle candidature",
    `${cand.prenom} ${cand.nom} a postulé à « ${offre.intitule} » (${offre.employeur.nomEtablissement}, ${offre.reference}).`,
    `/admin/demandes/${offreId}`,
  );
  revalidatePath("/candidat", "layout");
  redirect(`/candidat/candidatures?envoyee=${c.id}`);
}

export async function retirerCandidature(id: string) {
  const u = await exigerRole("CANDIDAT");
  const c = await prisma.candidature.findFirst({ where: { id, candidatId: u.id } });
  if (!c || !RETIRABLE.includes(c.statut)) return;
  await prisma.candidature.update({ where: { id }, data: { statut: "RETIREE" } });
  await prisma.journalActivite.create({ data: { userId: u.id, action: "CANDIDATURE_RETIREE", cibleType: "CANDIDATURE", cibleId: id } });
  revalidatePath("/candidat/candidatures");
}

/** Le candidat soumet son profil complet à la vérification de l'agence. */
export async function demanderVerification() {
  const u = await exigerRole("CANDIDAT");
  const completion = await recalculerCompletion(u.id);
  if (!completion.complet) redirect(`/candidat/profil?etape=${completion.premiereManquante}`);
  const c = await prisma.candidat.findUniqueOrThrow({ where: { userId: u.id } });
  if (c.statutVerification === "NON_VERIFIE" || c.statutVerification === "REFUSE") {
    await prisma.candidat.update({ where: { userId: u.id }, data: { statutVerification: "EN_COURS" } });
    await notifierAgence("SYSTEME", "Profil à vérifier", `${c.prenom} ${c.nom} demande la vérification de son profil.`, `/admin/candidats/${u.id}`);
  }
  revalidatePath("/candidat", "layout");
}
