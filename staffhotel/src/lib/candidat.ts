import "server-only";
import { prisma } from "@/lib/prisma";
import { calculerCompletion } from "@/lib/completion";

export async function chargerProfil(userId: string) {
  return prisma.candidat.findUniqueOrThrow({
    where: { userId },
    include: {
      metiers: { select: { id: true, libelle: true, slug: true } },
      ville: true,
      quartier: true,
      experiences: { orderBy: { dateDebut: "desc" }, include: { metier: { select: { libelle: true } } } },
      formations: { orderBy: { annee: "desc" } },
      documents: { orderBy: { createdAt: "desc" } },
    },
  });
}

export type Profil = Awaited<ReturnType<typeof chargerProfil>>;

export function completionDe(p: Profil) {
  return calculerCompletion({
    prenom: p.prenom,
    nom: p.nom,
    dateNaissance: p.dateNaissance,
    telephoneContact: p.telephoneContact,
    quartierId: p.quartierId,
    niveau: p.niveau,
    typesContrat: p.typesContrat,
    langues: p.langues,
    competences: p.competences,
    nbMetiers: p.metiers.length,
    nbExperiences: p.experiences.length,
    nbFormations: p.formations.length,
    documents: p.documents,
  });
}

/** Recalcule et enregistre le taux de complétion après chaque modification. */
export async function recalculerCompletion(userId: string) {
  const p = await chargerProfil(userId);
  const c = completionDe(p);
  if (c.taux !== p.tauxCompletion) {
    await prisma.candidat.update({ where: { userId }, data: { tauxCompletion: c.taux } });
  }
  return c;
}
