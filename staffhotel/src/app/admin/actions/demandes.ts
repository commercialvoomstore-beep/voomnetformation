"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { StatutPipeline } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifier } from "@/lib/notifications";
import { avancerDemande, changerStatutDemande, changerStatutProposition, ORDRE_PIPELINE } from "@/lib/pipeline";
import { echec, reussite, type EtatForm } from "@/lib/formulaires";
import { formatDate, formatFCFA } from "@/lib/format";

const agence = () => exigerRole("ADMIN", "CONSEILLER");
const journal = (userId: string, action: string, cibleType: string, cibleId: string, details?: object) =>
  prisma.journalActivite.create({ data: { userId, action, cibleType, cibleId, details } });
const rafraichir = () => {
  revalidatePath("/admin", "layout");
  revalidatePath("/employeur", "layout");
  revalidatePath("/candidat", "layout");
};

// ── Statut de la demande (pipeline) ────────────────────────
export async function changerStatut(demandeId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await agence();
  const statut = String(fd.get("statut") ?? "") as StatutPipeline;
  if (!ORDRE_PIPELINE.includes(statut)) return echec({ statut: "Statut inconnu." }, fd);
  const commentaire = String(fd.get("commentaire") ?? "").trim().slice(0, 300) || undefined;
  const d = await prisma.demandePersonnel.findUniqueOrThrow({ where: { id: demandeId }, include: { employeur: true } });
  if (d.employeur.statutValidation !== "VALIDE" && statut !== "CLOTURE") {
    return echec({ statut: "L'employeur n'est pas encore validé." }, fd);
  }
  const change = await changerStatutDemande(demandeId, statut, u.id, commentaire);
  if (!change) return echec({ statut: "La demande est déjà à ce statut." }, fd);
  await prisma.demandePersonnel.update({
    where: { id: demandeId },
    data: { conseillerId: d.conseillerId ?? u.id, ...(statut === "CLOTURE" ? { publiee: false } : {}) },
  });
  if (statut === "VALIDEE" || statut === "RECHERCHE_EN_COURS") {
    await notifier(d.employeurId, "SYSTEME", "Votre demande est prise en charge", `« ${d.intitule} » (${d.reference}) : votre conseiller recherche des profils.`, `/employeur/demandes/${d.id}`);
  }
  rafraichir();
  return reussite("Statut mis à jour.");
}

/** Déplacement d'une carte du kanban d'une colonne (avant / arrière). */
export async function deplacerDemande(demandeId: string, sens: 1 | -1) {
  const u = await agence();
  const d = await prisma.demandePersonnel.findUniqueOrThrow({ where: { id: demandeId }, select: { statut: true } });
  const cible = ORDRE_PIPELINE[ORDRE_PIPELINE.indexOf(d.statut) + sens];
  if (!cible) return;
  await changerStatutDemande(demandeId, cible, u.id, "Déplacé depuis le kanban");
  rafraichir();
}

export async function basculerPublication(demandeId: string) {
  const u = await agence();
  const d = await prisma.demandePersonnel.findUniqueOrThrow({ where: { id: demandeId } });
  await prisma.demandePersonnel.update({
    where: { id: demandeId },
    data: { publiee: !d.publiee, publieeAt: !d.publiee ? new Date() : d.publieeAt },
  });
  await journal(u.id, d.publiee ? "OFFRE_DEPUBLIEE" : "OFFRE_PUBLIEE", "DEMANDE", demandeId);
  rafraichir();
}

export async function assignerConseiller(demandeId: string, fd: FormData) {
  const u = await agence();
  const conseillerId = String(fd.get("conseillerId") ?? "");
  const c = await prisma.conseiller.findUnique({ where: { userId: conseillerId } });
  if (!c) return;
  await prisma.demandePersonnel.update({ where: { id: demandeId }, data: { conseillerId } });
  await journal(u.id, "CONSEILLER_ASSIGNE", "DEMANDE", demandeId, { conseillerId });
  rafraichir();
}

// ── Propositions ───────────────────────────────────────────
export async function ajouterCandidat(demandeId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await agence();
  const candidatId = String(fd.get("candidatId") ?? "");
  if (!candidatId) return echec({ candidatId: "Choisissez un candidat." }, fd);
  const existe = await prisma.proposition.findUnique({ where: { demandeId_candidatId: { demandeId, candidatId } } });
  if (existe) return echec({ candidatId: "Ce candidat est déjà sur cette demande." }, fd);
  const candidature = await prisma.candidature.findUnique({ where: { demandeId_candidatId: { demandeId, candidatId } } });
  await prisma.$transaction(async (tx) => {
    const p = await tx.proposition.create({
      data: { demandeId, candidatId, conseillerId: u.id, candidatureId: candidature?.id },
    });
    await tx.historiqueStatut.create({ data: { entite: "PROPOSITION", propositionId: p.id, nouveauStatut: "PRESELECTIONNE", auteurId: u.id } });
    if (candidature) await tx.candidature.update({ where: { id: candidature.id }, data: { statut: "PRESELECTIONNEE" } });
    await avancerDemande(demandeId, "RECHERCHE_EN_COURS", u.id, "Premier candidat présélectionné", tx);
  });
  rafraichir();
  return reussite("Candidat présélectionné (visible par l'agence uniquement).");
}

/** Depuis la fiche d'un candidat : l'ajouter à une demande choisie dans une liste. */
export async function ajouterADemande(candidatId: string, etat: EtatForm, fd: FormData): Promise<EtatForm> {
  const demandeId = String(fd.get("demandeId") ?? "");
  if (!demandeId) return echec({ demandeId: "Choisissez une demande." }, fd);
  const relai = new FormData();
  relai.set("candidatId", candidatId);
  const r = await ajouterCandidat(demandeId, etat, relai);
  return r.erreurs ? echec({ demandeId: Object.values(r.erreurs)[0] }, fd) : r;
}

export async function traiterCandidature(candidatureId: string, decision: "PRESELECTIONNER" | "NON_RETENUE") {
  const u = await agence();
  const c = await prisma.candidature.findUniqueOrThrow({ where: { id: candidatureId }, include: { demande: true, proposition: true } });
  if (decision === "NON_RETENUE") {
    await prisma.candidature.update({ where: { id: candidatureId }, data: { statut: "NON_RETENUE" } });
    await notifier(c.candidatId, "CANDIDATURE_MISE_A_JOUR", "Candidature non retenue", `Votre candidature pour « ${c.demande.intitule} » n'a pas été retenue. D'autres offres vous attendent.`, "/candidat/tableau-de-bord");
  } else if (!c.proposition) {
    await prisma.$transaction(async (tx) => {
      const p = await tx.proposition.create({ data: { demandeId: c.demandeId, candidatId: c.candidatId, conseillerId: u.id, candidatureId } });
      await tx.historiqueStatut.create({ data: { entite: "PROPOSITION", propositionId: p.id, nouveauStatut: "PRESELECTIONNE", auteurId: u.id, commentaire: "Depuis une candidature" } });
      await tx.candidature.update({ where: { id: candidatureId }, data: { statut: "PRESELECTIONNEE" } });
      await avancerDemande(c.demandeId, "RECHERCHE_EN_COURS", u.id, undefined, tx);
    });
  }
  rafraichir();
}

/** Rend la proposition visible par l'employeur (coordonnées toujours masquées). */
export async function proposerAEmployeur(propositionId: string) {
  const u = await agence();
  const p = await prisma.proposition.findUniqueOrThrow({ where: { id: propositionId }, include: { demande: true, candidat: { select: { prenom: true, nom: true } } } });
  if (p.statut !== "PRESELECTIONNE") return;
  await prisma.$transaction(async (tx) => {
    await changerStatutProposition(propositionId, "PROPOSE", u.id, "Transmis à l'employeur", tx, { date: new Date() });
    await avancerDemande(p.demandeId, "CANDIDATS_PROPOSES", u.id, undefined, tx);
  });
  await notifier(p.demande.employeurId, "CANDIDAT_PROPOSE", "Nouveau candidat proposé", `${p.candidat.prenom} ${p.candidat.nom[0]}. est proposé(e) pour « ${p.demande.intitule} ».`, "/employeur/candidats-proposes");
  await journal(u.id, "CANDIDAT_PROPOSE", "PROPOSITION", propositionId);
  rafraichir();
}

/**
 * « Accorder » : l'employeur voit les coordonnées complètes du candidat,
 * pour CETTE proposition uniquement (règle appliquée dans lib/permissions.ts).
 */
export async function accorderCoordonnees(propositionId: string) {
  const u = await agence();
  const p = await prisma.proposition.findUniqueOrThrow({ where: { id: propositionId }, include: { demande: true, candidat: { select: { prenom: true, nom: true } } } });
  if (p.accordeAt || p.statut === "PRESELECTIONNE" || ["ECARTE_PAR_EMPLOYEUR", "RETIRE_PAR_AGENCE", "DESISTEMENT_CANDIDAT"].includes(p.statut)) return;
  await prisma.$transaction(async (tx) => {
    const extra = { accordeAt: new Date(), accordePar: { connect: { userId: u.id } } };
    if (p.statut === "PROPOSE") await changerStatutProposition(propositionId, "ACCORDE", u.id, "Coordonnées accordées", tx, extra);
    else {
      await tx.proposition.update({ where: { id: propositionId }, data: extra });
      await tx.historiqueStatut.create({ data: { entite: "PROPOSITION", propositionId, ancienStatut: p.statut, nouveauStatut: p.statut, auteurId: u.id, commentaire: "Coordonnées accordées" } });
    }
  });
  await notifier(p.demande.employeurId, "COORDONNEES_ACCORDEES", "Coordonnées accordées", `Les coordonnées de ${p.candidat.prenom} ${p.candidat.nom} sont visibles pour « ${p.demande.intitule} ».`, "/employeur/candidats-proposes");
  await journal(u.id, "COORDONNEES_ACCORDEES", "PROPOSITION", propositionId);
  rafraichir();
}

export async function retirerProposition(propositionId: string) {
  const u = await agence();
  const p = await prisma.proposition.findUniqueOrThrow({ where: { id: propositionId } });
  if (["RETENU", "RETIRE_PAR_AGENCE"].includes(p.statut)) return;
  await changerStatutProposition(propositionId, "RETIRE_PAR_AGENCE", u.id, "Retiré par l'agence");
  rafraichir();
}

// ── Confirmation du placement ──────────────────────────────
const schemaPlacement = z
  .object({
    dateDebut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date de début requise."),
    salaireConvenu: z
      .string()
      .transform((s) => s.replace(/\s/g, ""))
      .refine((s) => /^\d+$/.test(s) && Number(s) >= 30_000, "Salaire mensuel en FCFA (30 000 minimum).")
      .transform(Number),
    dureeEssai: z.coerce.number().int().min(0).max(6),
  });

export async function confirmerPlacement(propositionId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await agence();
  const r = schemaPlacement.safeParse(Object.fromEntries(fd));
  if (!r.success) return echec(r.error, fd);
  const p = await prisma.proposition.findUniqueOrThrow({
    where: { id: propositionId },
    include: { placement: true, demande: { include: { employeur: true } }, candidat: { select: { prenom: true, nom: true } } },
  });
  if (p.placement) return echec({ dateDebut: "Ce placement est déjà confirmé." }, fd);
  if (!p.accordeAt) return echec({ dateDebut: "Accordez d'abord les coordonnées à l'employeur." }, fd);
  const dejaPlaces = await prisma.placement.count({ where: { proposition: { demandeId: p.demandeId } } });
  if (dejaPlaces >= p.demande.nombrePostes) {
    return echec({ dateDebut: `Les ${p.demande.nombrePostes} poste(s) de cette demande sont déjà pourvus.` }, fd);
  }

  const debut = new Date(`${r.data.dateDebut}T00:00:00Z`);
  const finEssai = r.data.dureeEssai ? new Date(Date.UTC(debut.getUTCFullYear(), debut.getUTCMonth() + r.data.dureeEssai, debut.getUTCDate())) : null;
  const taux = Number(p.demande.employeur.tauxCommission ?? 50);
  const montant = Math.round((r.data.salaireConvenu * taux) / 100);

  const placement = await prisma.$transaction(async (tx) => {
    const pl = await tx.placement.create({
      data: { propositionId, dateDebut: debut, salaireConvenu: r.data.salaireConvenu, finPeriodeEssai: finEssai },
    });
    await tx.historiqueStatut.create({ data: { entite: "PLACEMENT", placementId: pl.id, nouveauStatut: "CONFIRME", auteurId: u.id } });
    await changerStatutProposition(propositionId, "RETENU", u.id, "Placement confirmé", tx);
    // La demande ne passe en « Placement confirmé » que lorsque tous les postes sont pourvus.
    const places = await tx.placement.count({ where: { proposition: { demandeId: p.demandeId } } });
    const postes = p.demande.nombrePostes;
    if (places >= postes) {
      await avancerDemande(p.demandeId, "PLACEMENT_CONFIRME", u.id, `${p.candidat.prenom} ${p.candidat.nom} placé(e) : ${places}/${postes} poste(s) pourvu(s)`, tx);
    } else {
      await tx.historiqueStatut.create({
        data: { entite: "DEMANDE", demandeId: p.demandeId, ancienStatut: p.demande.statut, nouveauStatut: p.demande.statut, auteurId: u.id, commentaire: `${p.candidat.prenom} ${p.candidat.nom} placé(e) : ${places}/${postes} poste(s) pourvu(s)` },
      });
    }
    const annee = new Date().getFullYear();
    const nb = await tx.facture.count({ where: { numero: { startsWith: `FAC-${annee}-` } } });
    await tx.facture.create({
      data: {
        numero: `FAC-${annee}-${String(nb + 1).padStart(4, "0")}`,
        placementId: pl.id,
        montant,
        dateEcheance: new Date(Date.now() + 15 * 86_400_000),
      },
    });
    return pl;
  });

  const quand = formatDate(debut);
  await notifier(p.demande.employeurId, "PLACEMENT_CONFIRME", "Placement confirmé", `${p.candidat.prenom} ${p.candidat.nom} rejoint votre équipe le ${quand} (« ${p.demande.intitule} »). Facture : ${formatFCFA(montant)}.`, "/employeur/factures");
  await notifier(p.candidatId, "PLACEMENT_CONFIRME", "Félicitations, vous êtes recruté(e) !", `Vous commencez le ${quand} chez ${p.demande.employeur.nomEtablissement} (« ${p.demande.intitule} »).`, "/candidat/candidatures");
  await journal(u.id, "PLACEMENT_CONFIRME", "PLACEMENT", placement.id, { montantFacture: montant });
  rafraichir();
  const pourvus = await prisma.placement.count({ where: { proposition: { demandeId: p.demandeId } } });
  return reussite(`Placement confirmé (${pourvus}/${p.demande.nombrePostes} poste${p.demande.nombrePostes > 1 ? "s" : ""}). Facture de ${formatFCFA(montant)} émise.`);
}
