import "server-only";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { exigerRole } from "@/lib/auth";
import { PROPOSITIONS_VISIBLES_EMPLOYEUR } from "@/lib/pipeline";

/**
 * Couche d'accès aux données côté EMPLOYEUR. Les règles métier sont appliquées
 * ici, côté serveur, et pas seulement à l'affichage :
 *  - un employeur non validé ne voit aucun candidat ;
 *  - les coordonnées (téléphone, WhatsApp, nom complet) ne sont lues en base
 *    que pour les propositions « accordées » par l'agence, et seulement celles-ci ;
 *  - les prétentions salariales, documents, date de naissance et notes internes
 *    ne sont JAMAIS sélectionnés.
 */

export async function employeurCourant() {
  const u = await exigerRole("EMPLOYEUR");
  const e = await prisma.employeur.findUniqueOrThrow({
    where: { userId: u.id },
    include: { ville: true, quartier: true },
  });
  return { user: u, employeur: e, valide: e.statutValidation === "VALIDE" };
}

/** Pour les actions serveur : l'employeur doit être validé. */
export async function exigerEmployeurValide() {
  const ctx = await employeurCourant();
  if (!ctx.valide) redirect("/employeur/tableau-de-bord?bloque=1");
  return ctx;
}

// Champs du candidat qu'un employeur peut voir AVANT accord de l'agence.
const selectCandidatPublic = {
  userId: true,
  prenom: true,
  nom: true, // réduit à l'initiale ci-dessous tant que non accordé
  niveau: true,
  langues: true,
  competences: true,
  disponibilite: true,
  statutVerification: true,
  presentation: true,
  quartier: { select: { nom: true } },
  ville: { select: { nom: true } },
  metiers: { select: { libelle: true } },
  experiences: {
    orderBy: { dateDebut: "desc" },
    take: 3,
    select: { poste: true, etablissement: true, dateDebut: true, dateFin: true },
  },
  formations: { take: 2, orderBy: { annee: "desc" }, select: { intitule: true, annee: true } },
} satisfies Prisma.CandidatSelect;

const selectProposition = {
  id: true,
  statut: true,
  date: true,
  accordeAt: true,
  motifEcart: true,
  demande: { select: { id: true, intitule: true, reference: true, metier: { select: { libelle: true } } } },
  candidat: { select: selectCandidatPublic },
  entretiens: { orderBy: { date: "desc" }, take: 1, select: { id: true, date: true, lieu: true, modalite: true, resultat: true, commentaire: true } },
} satisfies Prisma.PropositionSelect;

type PropositionBrute = Prisma.PropositionGetPayload<{ select: typeof selectProposition }>;

export type Coordonnees = { nomComplet: string; telephone: string | null; whatsapp: string | null };
export type PropositionEmployeur = Omit<PropositionBrute, "candidat"> & {
  candidat: Omit<PropositionBrute["candidat"], "nom"> & { nomAffiche: string };
  coordonnees: Coordonnees | null;
};

export async function propositionsPourEmployeur(
  employeurId: string,
  filtre: { demandeId?: string; inclureEcartes?: boolean; take?: number } = {},
): Promise<PropositionEmployeur[]> {
  const statuts = filtre.inclureEcartes
    ? PROPOSITIONS_VISIBLES_EMPLOYEUR
    : PROPOSITIONS_VISIBLES_EMPLOYEUR.filter((s) => s !== "ECARTE_PAR_EMPLOYEUR" && s !== "DESISTEMENT_CANDIDAT");

  const brutes = await prisma.proposition.findMany({
    where: {
      statut: { in: statuts },
      demande: { employeurId, employeur: { statutValidation: "VALIDE" }, ...(filtre.demandeId ? { id: filtre.demandeId } : {}) },
    },
    orderBy: { date: "desc" },
    take: filtre.take,
    select: selectProposition,
  });

  // Coordonnées : requête séparée, limitée aux propositions accordées.
  const accordees = brutes.filter((p) => p.accordeAt);
  const contacts = accordees.length
    ? await prisma.proposition.findMany({
        where: { id: { in: accordees.map((p) => p.id) }, accordeAt: { not: null } },
        select: { id: true, candidat: { select: { prenom: true, nom: true, telephoneContact: true, whatsapp: true } } },
      })
    : [];
  const parId = new Map(contacts.map((c) => [c.id, c.candidat]));

  return brutes.map(({ candidat: { nom, ...reste }, ...p }) => {
    const c = parId.get(p.id);
    return {
      ...p,
      candidat: { ...reste, nomAffiche: c ? `${c.prenom} ${c.nom}` : `${reste.prenom} ${nom.trim()[0] ?? ""}.` },
      coordonnees: c ? { nomComplet: `${c.prenom} ${c.nom}`, telephone: c.telephoneContact, whatsapp: c.whatsapp } : null,
    };
  });
}

/** Vérifie qu'une proposition appartient bien à l'employeur et lui est visible. */
export async function propositionDeLEmployeur(propositionId: string, employeurId: string) {
  return prisma.proposition.findFirst({
    where: {
      id: propositionId,
      statut: { in: PROPOSITIONS_VISIBLES_EMPLOYEUR },
      demande: { employeurId, employeur: { statutValidation: "VALIDE" } },
    },
    select: { id: true, statut: true, candidatId: true, demandeId: true, conseillerId: true, demande: { select: { intitule: true, reference: true } } },
  });
}
