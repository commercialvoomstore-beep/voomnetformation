"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { employeurCourant, exigerEmployeurValide, propositionDeLEmployeur } from "@/lib/permissions";
import { avancerDemande, changerStatutDemande, changerStatutProposition, prochaineReference } from "@/lib/pipeline";
import { notifier, notifierAgence } from "@/lib/notifications";
import { normaliserTelephone, formatDateHeure } from "@/lib/format";
import { AVANTAGES } from "@/lib/labels";

export type EtatForm = { erreurs?: Record<string, string>; valeurs?: Record<string, string | string[]>; n?: number; ok?: string };

function valeursDe(fd: FormData) {
  const v: Record<string, string | string[]> = {};
  for (const k of new Set(fd.keys())) {
    if (k.startsWith("$")) continue;
    const tout = fd.getAll(k).filter((x): x is string => typeof x === "string");
    if (tout.length) v[k] = tout.length > 1 ? tout : tout[0];
  }
  return v;
}
function echec(e: z.ZodError | Record<string, string>, fd: FormData): EtatForm {
  const erreurs: Record<string, string> = {};
  if (e instanceof z.ZodError) for (const i of e.issues) erreurs[String(i.path[0])] ??= i.message;
  else Object.assign(erreurs, e);
  return { erreurs, valeurs: valeursDe(fd), n: Date.now() };
}
/** Montant FCFA facultatif : « 150 000 » → 150000, vide → null. */
const entierOpt = (msg: string) =>
  z
    .string()
    .transform((s) => s.replace(/\s/g, ""))
    .refine((s) => s === "" || (/^\d+$/.test(s) && Number(s) >= 30_000 && Number(s) <= 10_000_000), msg)
    .transform((s) => (s === "" ? null : Number(s)));

// ── Demande de personnel ───────────────────────────────────
const schemaDemande = z
  .object({
    metierId: z.string({ error: "Choisissez un métier." }).min(1, "Choisissez un métier."),
    intitule: z.string().trim().min(3, "Intitulé du poste requis.").max(100),
    nombrePostes: z.coerce.number({ error: "Nombre requis." }).int().min(1, "Au moins 1 poste.").max(50, "50 postes maximum."),
    contrat: z.enum(["CDI", "CDD", "STAGE", "EXTRA"], { error: "Choisissez un contrat." }),
    dureeContrat: z.string().trim().max(60),
    quartierId: z.string({ error: "Choisissez le lieu de travail." }).min(1, "Choisissez le lieu de travail."),
    horaires: z.string().trim().min(3, "Précisez les horaires.").max(120),
    salaireMin: entierOpt("Salaire mensuel en FCFA (30 000 minimum)."),
    salaireMax: entierOpt("Salaire mensuel en FCFA (30 000 minimum)."),
    avantages: z.array(z.enum(AVANTAGES)),
    description: z.string().trim().max(1500),
    profilRecherche: z.string().trim().max(1000),
    dateDebutSouhaitee: z.string(),
    urgence: z.enum(["NORMALE", "URGENTE"]),
  });

/**
 * Contrôles croisés, faits à part pour qu'ils s'affichent en même temps que
 * les erreurs de champs (zod ne lance pas les raffinements si un champ échoue).
 */
function controlesCroises(fd: FormData) {
  const e: Record<string, string> = {};
  const n = (k: string) => Number(String(fd.get(k) ?? "").replace(/\s/g, "")) || 0;
  const contrat = String(fd.get("contrat") ?? "");
  if (n("salaireMin") && n("salaireMax") && n("salaireMax") < n("salaireMin")) e.salaireMax = "Le maximum doit être supérieur au minimum.";
  if ((contrat === "CDD" || contrat === "EXTRA") && !String(fd.get("dureeContrat") ?? "").trim()) e.dureeContrat = "Précisez la durée ou les dates de la mission.";
  const debut = String(fd.get("dateDebutSouhaitee") ?? "");
  if (debut && new Date(debut) < new Date(new Date().toDateString())) e.dateDebutSouhaitee = "La date ne peut pas être passée.";
  return e;
}

export async function creerDemande(_: EtatForm, fd: FormData): Promise<EtatForm> {
  const { user, employeur } = await exigerEmployeurValide();
  const r = schemaDemande.safeParse({ ...Object.fromEntries(fd), avantages: fd.getAll("avantages") });
  const croises = controlesCroises(fd);
  if (!r.success || Object.keys(croises).length) {
    const erreurs: Record<string, string> = { ...croises };
    if (!r.success) for (const i of r.error.issues) erreurs[String(i.path[0])] ??= i.message;
    return echec(erreurs, fd);
  }
  const d = r.data;
  const quartier = await prisma.quartier.findUnique({ where: { id: d.quartierId } });
  const metier = await prisma.metier.findUnique({ where: { id: d.metierId } });
  if (!quartier) return echec({ quartierId: "Lieu inconnu." }, fd);
  if (!metier) return echec({ metierId: "Métier inconnu." }, fd);

  const demande = await prisma.$transaction(async (tx) => {
    const creee = await tx.demandePersonnel.create({
      data: {
        reference: await prochaineReference(tx),
        employeurId: employeur.userId,
        metierId: metier.id,
        intitule: d.intitule,
        nombrePostes: d.nombrePostes,
        contrat: d.contrat,
        dureeContrat: d.dureeContrat || null,
        villeId: quartier.villeId,
        quartierId: quartier.id,
        horaires: d.horaires,
        salaireMin: d.salaireMin,
        salaireMax: d.salaireMax ?? d.salaireMin,
        avantages: d.avantages,
        description: d.description || null,
        profilRecherche: d.profilRecherche || null,
        dateDebutSouhaitee: d.dateDebutSouhaitee ? new Date(`${d.dateDebutSouhaitee}T00:00:00Z`) : null,
        urgence: d.urgence,
      },
    });
    await tx.historiqueStatut.create({
      data: { entite: "DEMANDE", demandeId: creee.id, nouveauStatut: "DEMANDE_RECUE", auteurId: user.id, commentaire: "Demande créée par l'employeur" },
    });
    await tx.journalActivite.create({ data: { userId: user.id, action: "DEMANDE_CREEE", cibleType: "DEMANDE", cibleId: creee.id } });
    return creee;
  });

  await notifierAgence(
    "NOUVELLE_DEMANDE",
    `Nouvelle demande${d.urgence === "URGENTE" ? " URGENTE" : ""} de personnel`,
    `${employeur.nomEtablissement} : ${d.nombrePostes} × ${d.intitule} (${demande.reference}).`,
    `/admin/demandes/${demande.id}`,
  );
  revalidatePath("/employeur", "layout");
  redirect(`/employeur/demandes/${demande.id}?creee=1`);
}

export async function annulerDemande(demandeId: string) {
  const { user, employeur } = await exigerEmployeurValide();
  const d = await prisma.demandePersonnel.findFirst({ where: { id: demandeId, employeurId: employeur.userId } });
  if (!d || !["DEMANDE_RECUE", "VALIDEE", "RECHERCHE_EN_COURS"].includes(d.statut)) return;
  await prisma.$transaction(async (tx) => {
    await changerStatutDemande(demandeId, "CLOTURE", user.id, "Annulée par l'employeur", tx);
    await tx.demandePersonnel.update({ where: { id: demandeId }, data: { publiee: false } });
  });
  await notifierAgence("SYSTEME", "Demande annulée", `${employeur.nomEtablissement} a annulé « ${d.intitule} » (${d.reference}).`, `/admin/demandes/${demandeId}`);
  revalidatePath("/employeur", "layout");
}

// ── Actions sur un candidat proposé ────────────────────────
async function contexteProposition(propositionId: string) {
  const ctx = await exigerEmployeurValide();
  const p = await propositionDeLEmployeur(propositionId, ctx.employeur.userId);
  if (!p) throw new Error("Proposition introuvable");
  return { ...ctx, p };
}

async function prevenirConseiller(conseillerId: string, titre: string, contenu: string, demandeId: string) {
  await notifier(conseillerId, "CANDIDATURE_MISE_A_JOUR", titre, contenu, `/admin/demandes/${demandeId}`);
}

const schemaEntretien = z.object({
  date: z
    .string()
    .min(1, "Choisissez une date et une heure.")
    .transform((s) => new Date(`${s}:00Z`)) // Abidjan est à UTC+0 toute l'année
    .refine((d) => !Number.isNaN(d.getTime()) && d > new Date(), "La date doit être dans le futur."),
  lieu: z.string().trim().min(3, "Indiquez le lieu.").max(150),
  modalite: z.enum(["Sur place", "Essai en cuisine", "Visioconférence", "Téléphone"]),
});

export async function planifierEntretien(propositionId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const { user, employeur, p } = await contexteProposition(propositionId);
  if (!["PROPOSE", "ACCORDE", "ENTRETIEN_EFFECTUE"].includes(p.statut)) return echec({ date: "Un entretien est déjà planifié pour ce candidat." }, fd);
  const r = schemaEntretien.safeParse(Object.fromEntries(fd));
  if (!r.success) return echec(r.error, fd);

  await prisma.$transaction(async (tx) => {
    await tx.entretien.create({ data: { propositionId, date: r.data.date, lieu: r.data.lieu, modalite: r.data.modalite } });
    await changerStatutProposition(propositionId, "ENTRETIEN_PLANIFIE", user.id, `Entretien demandé par l'employeur (${r.data.modalite})`, tx);
    await avancerDemande(p.demandeId, "ENTRETIEN_PLANIFIE", user.id, "Premier entretien planifié", tx);
  });
  const quand = formatDateHeure(r.data.date);
  await notifier(
    p.candidatId,
    "ENTRETIEN_PLANIFIE",
    "Entretien proposé",
    `${employeur.nomEtablissement} souhaite vous rencontrer ${quand} (${r.data.lieu}) pour « ${p.demande.intitule} ». Votre conseiller vous appelle pour confirmer.`,
    "/candidat/candidatures",
  );
  await prevenirConseiller(p.conseillerId, "Entretien planifié par l'employeur", `${employeur.nomEtablissement} : entretien ${quand} pour ${p.demande.reference}. Confirmez avec le candidat.`, p.demandeId);
  revalidatePath("/employeur", "layout");
  return { ok: `Entretien planifié ${quand}. L'agence confirme avec le candidat.`, n: Date.now() };
}

export async function ecarterCandidat(propositionId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const { user, employeur, p } = await contexteProposition(propositionId);
  if (["RETENU", "ECARTE_PAR_EMPLOYEUR"].includes(p.statut)) return {};
  const motif = String(fd.get("motif") ?? "").trim().slice(0, 300) || null;
  await changerStatutProposition(propositionId, "ECARTE_PAR_EMPLOYEUR", user.id, motif ?? "Écarté par l'employeur", prisma, { motifEcart: motif });
  await prevenirConseiller(p.conseillerId, "Candidat écarté", `${employeur.nomEtablissement} a écarté un candidat sur ${p.demande.reference}${motif ? ` : ${motif}` : ""}.`, p.demandeId);
  revalidatePath("/employeur", "layout");
  return { ok: "Candidat écarté.", n: Date.now() };
}

export async function retourEntretien(propositionId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const { user, employeur, p } = await contexteProposition(propositionId);
  if (p.statut !== "ENTRETIEN_PLANIFIE") return {};
  const r = z
    .object({ resultat: z.enum(["FAVORABLE", "DEFAVORABLE", "ABSENT"], { error: "Choisissez un résultat." }), commentaire: z.string().trim().max(500) })
    .safeParse({ resultat: fd.get("resultat") ?? undefined, commentaire: fd.get("commentaire") ?? "" });
  if (!r.success) return echec(r.error, fd);
  const entretien = await prisma.entretien.findFirst({ where: { propositionId }, orderBy: { date: "desc" } });
  if (!entretien) return {};

  await prisma.$transaction(async (tx) => {
    await tx.entretien.update({ where: { id: entretien.id }, data: { resultat: r.data.resultat, commentaire: r.data.commentaire || null } });
    if (r.data.resultat === "DEFAVORABLE") {
      await changerStatutProposition(propositionId, "ECARTE_PAR_EMPLOYEUR", user.id, "Entretien défavorable", tx, { motifEcart: r.data.commentaire || "Entretien défavorable" });
    } else {
      await changerStatutProposition(propositionId, "ENTRETIEN_EFFECTUE", user.id, r.data.resultat === "ABSENT" ? "Candidat absent à l'entretien" : "Entretien favorable", tx);
      await avancerDemande(p.demandeId, "ENTRETIEN_EFFECTUE", user.id, undefined, tx);
    }
  });
  await prevenirConseiller(p.conseillerId, "Retour d'entretien", `${employeur.nomEtablissement} (${p.demande.reference}) : entretien ${r.data.resultat.toLowerCase()}.`, p.demandeId);
  revalidatePath("/employeur", "layout");
  return { ok: "Merci pour votre retour.", n: Date.now() };
}

export async function souhaiterRecruter(propositionId: string) {
  const { user, employeur, p } = await contexteProposition(propositionId);
  if (p.statut !== "ENTRETIEN_EFFECTUE") return;
  await prisma.$transaction(async (tx) => {
    await changerStatutProposition(propositionId, "OFFRE_FAITE", user.id, "L'employeur souhaite recruter", tx);
    await avancerDemande(p.demandeId, "OFFRE_FAITE", user.id, undefined, tx);
  });
  await prevenirConseiller(p.conseillerId, "L'employeur souhaite recruter", `${employeur.nomEtablissement} veut recruter le candidat sur ${p.demande.reference}. Confirmez le placement (date de début, salaire).`, p.demandeId);
  await notifier(p.candidatId, "CANDIDATURE_MISE_A_JOUR", "Bonne nouvelle !", `${employeur.nomEtablissement} souhaite vous recruter pour « ${p.demande.intitule} ». Votre conseiller vous contacte pour finaliser.`, "/candidat/candidatures");
  revalidatePath("/employeur", "layout");
}

// ── Fiche établissement (possible même avant validation) ───
const schemaEtablissement = z.object({
  nomEtablissement: z.string().trim().min(2, "Nom requis.").max(100),
  type: z.enum(["HOTEL", "RESTAURANT", "TRAITEUR", "EVENEMENTIEL", "BAR_LOUNGE", "RESIDENCE_HOTELIERE", "AUTRE"]),
  description: z.string().trim().max(1000),
  adresse: z.string().trim().max(200),
  quartierId: z.string({ error: "Choisissez la localisation." }).min(1, "Choisissez la localisation."),
  rccm: z.string().trim().max(40),
  contactNom: z.string().trim().min(2, "Nom du contact requis.").max(80),
  contactFonction: z.string().trim().max(80),
  contactTelephone: z
    .string()
    .trim()
    .transform(normaliserTelephone)
    .refine((t) => /^\+225\d{10}$/.test(t), "Numéro ivoirien à 10 chiffres attendu."),
  contactEmail: z.union([z.literal(""), z.email("E-mail invalide.")]),
});

export async function enregistrerEtablissement(_: EtatForm, fd: FormData): Promise<EtatForm> {
  const { user } = await employeurCourant();
  const r = schemaEtablissement.safeParse(Object.fromEntries(fd));
  if (!r.success) return echec(r.error, fd);
  const q = await prisma.quartier.findUnique({ where: { id: r.data.quartierId } });
  if (!q) return echec({ quartierId: "Localisation inconnue." }, fd);
  const d = r.data;
  await prisma.employeur.update({
    where: { userId: user.id },
    data: {
      nomEtablissement: d.nomEtablissement,
      type: d.type,
      description: d.description || null,
      adresse: d.adresse || null,
      quartierId: q.id,
      villeId: q.villeId,
      rccm: d.rccm || null,
      contactNom: d.contactNom,
      contactFonction: d.contactFonction || null,
      contactTelephone: d.contactTelephone,
      contactEmail: d.contactEmail ? d.contactEmail.toLowerCase() : null,
    },
  });
  revalidatePath("/employeur", "layout");
  return { ok: "Fiche enregistrée.", n: Date.now() };
}
