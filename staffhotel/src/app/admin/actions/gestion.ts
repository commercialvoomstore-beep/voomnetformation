"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { StatutPlacement } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifier } from "@/lib/notifications";
import { changerStatutDemande, changerStatutPlacement } from "@/lib/pipeline";
import { echec, reussite, type EtatForm } from "@/lib/formulaires";
import { normaliserTelephone } from "@/lib/format";

// Actions réservées à l'ADMINISTRATEUR (les conseillers n'y ont pas accès).
const admin = () => exigerRole("ADMIN");
const agence = () => exigerRole("ADMIN", "CONSEILLER");
const journal = (userId: string, action: string, cibleType: string, cibleId: string, details?: object) =>
  prisma.journalActivite.create({ data: { userId, action, cibleType, cibleId, details } });

// ── Suivi des placements (conseillers et admin) ────────────
const SYNCHRO_DEMANDE: Partial<Record<StatutPlacement, "PERIODE_ESSAI" | "PLACEMENT_DEFINITIF" | "RECHERCHE_EN_COURS" | "CLOTURE">> = {
  PERIODE_ESSAI: "PERIODE_ESSAI",
  DEFINITIF: "PLACEMENT_DEFINITIF",
  ROMPU_PERIODE_ESSAI: "RECHERCHE_EN_COURS",
  TERMINE: "CLOTURE",
};

export async function changerPlacement(placementId: string, statut: StatutPlacement) {
  const u = await agence();
  const pl = await prisma.placement.findUniqueOrThrow({ where: { id: placementId }, include: { proposition: { include: { demande: true } } } });
  await prisma.$transaction(async (tx) => {
    await changerStatutPlacement(placementId, statut, u.id, undefined, tx);
    const cible = SYNCHRO_DEMANDE[statut];
    if (cible) {
      await changerStatutDemande(pl.proposition.demandeId, cible, u.id, statut === "ROMPU_PERIODE_ESSAI" ? "Période d'essai rompue : nouvelle recherche" : undefined, tx);
    }
  });
  if (statut === "ROMPU_PERIODE_ESSAI") {
    await notifier(pl.proposition.demande.employeurId, "SYSTEME", "Nouvelle recherche lancée", `Suite à la rupture de la période d'essai, votre conseiller relance la recherche pour « ${pl.proposition.demande.intitule} ».`, `/employeur/demandes/${pl.proposition.demandeId}`);
  }
  await journal(u.id, `PLACEMENT_${statut}`, "PLACEMENT", placementId);
  revalidatePath("/admin", "layout");
  revalidatePath("/employeur", "layout");
}

// ── Validation des employeurs ──────────────────────────────
export async function validerEmployeur(userId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await admin();
  const taux = Number(String(fd.get("tauxCommission") ?? "").replace(",", "."));
  if (!(taux > 0 && taux <= 100)) return echec({ tauxCommission: "Taux entre 1 et 100 %." }, fd);
  const e = await prisma.employeur.update({
    where: { userId },
    data: { statutValidation: "VALIDE", valideAt: new Date(), valideParId: u.id, motifRefus: null, tauxCommission: taux },
  });
  await journal(u.id, "EMPLOYEUR_VALIDE", "EMPLOYEUR", userId, { taux });
  await notifier(userId, "COMPTE_VALIDE", "Votre compte est validé", `Bienvenue ${e.nomEtablissement} ! Vous pouvez publier vos demandes de personnel.`, "/employeur/nouvelle-demande");
  revalidatePath("/admin", "layout");
  return reussite(`${e.nomEtablissement} validé.`);
}

export async function refuserEmployeur(userId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await admin();
  const motif = String(fd.get("motif") ?? "").trim().slice(0, 300);
  if (motif.length < 5) return echec({ motif: "Indiquez le motif (communiqué à l'employeur)." }, fd);
  await prisma.employeur.update({ where: { userId }, data: { statutValidation: "REFUSE", motifRefus: motif, valideAt: null, valideParId: null } });
  await journal(u.id, "EMPLOYEUR_REFUSE", "EMPLOYEUR", userId, { motif });
  await notifier(userId, "SYSTEME", "Compte non validé", motif);
  revalidatePath("/admin", "layout");
  return reussite("Compte refusé.");
}

// ── Facturation ────────────────────────────────────────────
const schemaPaiement = z.object({
  moyenPaiement: z.enum(["WAVE", "ORANGE_MONEY", "MTN_MOMO", "MOOV_MONEY", "VIREMENT", "ESPECES", "CHEQUE"], { error: "Choisissez le moyen de paiement." }),
  referencePaiement: z.string().trim().max(80),
});

export async function marquerPayee(factureId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await admin();
  const r = schemaPaiement.safeParse({ moyenPaiement: fd.get("moyenPaiement") ?? undefined, referencePaiement: fd.get("referencePaiement") ?? "" });
  if (!r.success) return echec(r.error, fd);
  const f = await prisma.facture.findUniqueOrThrow({ where: { id: factureId } });
  if (f.statut !== "A_PAYER") return echec({ moyenPaiement: "Cette facture n'est pas à payer." }, fd);
  await prisma.facture.update({
    where: { id: factureId },
    data: { statut: "PAYEE", payeeAt: new Date(), moyenPaiement: r.data.moyenPaiement, referencePaiement: r.data.referencePaiement || null },
  });
  await journal(u.id, "FACTURE_PAYEE", "FACTURE", factureId, { moyen: r.data.moyenPaiement });
  revalidatePath("/admin", "layout");
  revalidatePath("/employeur", "layout");
  return reussite(`Facture ${f.numero} marquée payée.`);
}

export async function annulerFacture(factureId: string) {
  const u = await admin();
  await prisma.facture.updateMany({ where: { id: factureId, statut: "A_PAYER" }, data: { statut: "ANNULEE" } });
  await journal(u.id, "FACTURE_ANNULEE", "FACTURE", factureId);
  revalidatePath("/admin", "layout");
  revalidatePath("/employeur", "layout");
}

// ── Utilisateurs ───────────────────────────────────────────
export async function basculerSuspension(userId: string) {
  const u = await admin();
  if (userId === u.id) return; // on ne se suspend pas soi-même
  const cible = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const statut = cible.statut === "SUSPENDU" ? "ACTIF" : "SUSPENDU";
  await prisma.user.update({ where: { id: userId }, data: { statut } });
  await journal(u.id, statut === "SUSPENDU" ? "COMPTE_SUSPENDU" : "COMPTE_REACTIVE", "USER", userId);
  revalidatePath("/admin/utilisateurs");
}

const schemaMembre = z.object({
  prenom: z.string().trim().min(2, "Prénom requis.").max(60),
  nom: z.string().trim().min(2, "Nom requis.").max(60),
  email: z.email("E-mail invalide."),
  telephone: z
    .string()
    .trim()
    .transform(normaliserTelephone)
    .refine((t) => /^\+225\d{10}$/.test(t), "Numéro ivoirien à 10 chiffres attendu."),
  role: z.enum(["CONSEILLER", "ADMIN"]),
  motDePasse: z.string().min(8, "8 caractères minimum.").regex(/\d/, "Ajoutez au moins un chiffre."),
});

export async function creerMembre(_: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await admin();
  const r = schemaMembre.safeParse(Object.fromEntries(fd));
  if (!r.success) return echec(r.error, fd);
  const d = r.data;
  const existe = await prisma.user.findFirst({ where: { OR: [{ email: d.email.toLowerCase() }, { telephone: d.telephone }] } });
  if (existe) return echec({ email: "Un compte existe déjà avec cet e-mail ou ce téléphone." }, fd);
  const cree = await prisma.user.create({
    data: {
      role: d.role,
      email: d.email.toLowerCase(),
      telephone: d.telephone,
      motDePasseHash: await bcrypt.hash(d.motDePasse, 10),
      statut: "ACTIF",
      emailVerifie: new Date(),
      conseiller: { create: { prenom: d.prenom, nom: d.nom } },
    },
  });
  await journal(u.id, "MEMBRE_CREE", "USER", cree.id, { role: d.role });
  revalidatePath("/admin/utilisateurs");
  return reussite(`Compte ${d.role === "ADMIN" ? "administrateur" : "conseiller"} créé pour ${d.prenom} ${d.nom}.`);
}
