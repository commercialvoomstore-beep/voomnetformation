import "server-only";
import type { Prisma, StatutPipeline, StatutPlacement, StatutProposition } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * SEUL point d'écriture des statuts (demande, proposition, placement).
 * Chaque changement met à jour le statut ET insère une ligne dans
 * `historique_statuts` (date + auteur), dans la même transaction.
 */

export const ORDRE_PIPELINE: StatutPipeline[] = [
  "DEMANDE_RECUE",
  "VALIDEE",
  "RECHERCHE_EN_COURS",
  "CANDIDATS_PROPOSES",
  "ENTRETIEN_PLANIFIE",
  "ENTRETIEN_EFFECTUE",
  "OFFRE_FAITE",
  "PLACEMENT_CONFIRME",
  "PERIODE_ESSAI",
  "PLACEMENT_DEFINITIF",
  "CLOTURE",
];

type Tx = Prisma.TransactionClient;

export async function changerStatutDemande(
  demandeId: string,
  nouveau: StatutPipeline,
  auteurId: string,
  commentaire?: string,
  tx: Tx = prisma,
) {
  const d = await tx.demandePersonnel.findUniqueOrThrow({ where: { id: demandeId }, select: { statut: true } });
  if (d.statut === nouveau) return false;
  await tx.demandePersonnel.update({ where: { id: demandeId }, data: { statut: nouveau, statutChangeAt: new Date() } });
  await tx.historiqueStatut.create({
    data: { entite: "DEMANDE", demandeId, ancienStatut: d.statut, nouveauStatut: nouveau, auteurId, commentaire },
  });
  return true;
}

/** Fait avancer la demande jusqu'à `cible`, jamais en arrière (utilisé par les actions automatiques). */
export async function avancerDemande(demandeId: string, cible: StatutPipeline, auteurId: string, commentaire?: string, tx: Tx = prisma) {
  const d = await tx.demandePersonnel.findUniqueOrThrow({ where: { id: demandeId }, select: { statut: true } });
  if (ORDRE_PIPELINE.indexOf(cible) <= ORDRE_PIPELINE.indexOf(d.statut) || d.statut === "CLOTURE") return false;
  return changerStatutDemande(demandeId, cible, auteurId, commentaire, tx);
}

export async function changerStatutProposition(
  propositionId: string,
  nouveau: StatutProposition,
  auteurId: string,
  commentaire?: string,
  tx: Tx = prisma,
  extra: Prisma.PropositionUpdateInput = {},
) {
  const p = await tx.proposition.findUniqueOrThrow({ where: { id: propositionId }, select: { statut: true } });
  await tx.proposition.update({ where: { id: propositionId }, data: { ...extra, statut: nouveau } });
  if (p.statut !== nouveau) {
    await tx.historiqueStatut.create({
      data: { entite: "PROPOSITION", propositionId, ancienStatut: p.statut, nouveauStatut: nouveau, auteurId, commentaire },
    });
  }
  return p.statut !== nouveau;
}

export async function changerStatutPlacement(placementId: string, nouveau: StatutPlacement, auteurId: string, commentaire?: string, tx: Tx = prisma) {
  const p = await tx.placement.findUniqueOrThrow({ where: { id: placementId }, select: { statut: true } });
  if (p.statut === nouveau) return false;
  await tx.placement.update({ where: { id: placementId }, data: { statut: nouveau } });
  await tx.historiqueStatut.create({
    data: { entite: "PLACEMENT", placementId, ancienStatut: p.statut, nouveauStatut: nouveau, auteurId, commentaire },
  });
  return true;
}

/** Statuts de proposition visibles par l'employeur (les présélections internes ne le sont pas). */
export const PROPOSITIONS_VISIBLES_EMPLOYEUR: StatutProposition[] = [
  "PROPOSE",
  "ACCORDE",
  "ENTRETIEN_PLANIFIE",
  "ENTRETIEN_EFFECTUE",
  "OFFRE_FAITE",
  "RETENU",
  "ECARTE_PAR_EMPLOYEUR",
  "DESISTEMENT_CANDIDAT",
];

/** Statuts de demande considérés « en cours » côté employeur. */
export const DEMANDES_EN_COURS: StatutPipeline[] = ORDRE_PIPELINE.slice(0, 7);
export const DEMANDES_POURVUES: StatutPipeline[] = ["PLACEMENT_CONFIRME", "PERIODE_ESSAI", "PLACEMENT_DEFINITIF"];

/** Génère la prochaine référence « DP-AAAA-NNNN ». */
export async function prochaineReference(tx: Tx = prisma) {
  const annee = new Date().getFullYear();
  const prefixe = `DP-${annee}-`;
  const derniere = await tx.demandePersonnel.findFirst({
    where: { reference: { startsWith: prefixe } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const n = derniere ? Number(derniere.reference.slice(prefixe.length)) + 1 : 1;
  return `${prefixe}${String(n).padStart(4, "0")}`;
}
