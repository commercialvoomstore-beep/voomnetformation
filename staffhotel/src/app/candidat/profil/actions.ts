"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recalculerCompletion } from "@/lib/candidat";
import { normaliserTelephone } from "@/lib/format";
import { deposer, stockage } from "@/lib/stockage";

export type EtatEtape = {
  erreurs?: Record<string, string>;
  ok?: string;
  /** Saisie renvoyée en cas d'erreur, pour ne pas vider le formulaire. */
  valeurs?: Record<string, string | string[]>;
  /** Change à chaque réponse : sert de `key` pour remonter le formulaire. */
  n?: number;
};

function valeursDe(fd: FormData) {
  const v: Record<string, string | string[]> = {};
  for (const k of new Set(fd.keys())) {
    if (k.startsWith("$")) continue;
    const tout = fd.getAll(k).filter((x): x is string => typeof x === "string");
    if (tout.length) v[k] = tout.length > 1 ? tout : tout[0];
  }
  return v;
}

const telIvoirien = z
  .string()
  .trim()
  .transform(normaliserTelephone)
  .refine((t) => /^\+225\d{10}$/.test(t), "Numéro ivoirien à 10 chiffres attendu.");
const optionnel = <T extends z.ZodType>(s: T) =>
  z.union([z.literal(""), s]).transform((v) => (v === "" ? null : (v as z.output<T>)));

function erreursDe(e: z.ZodError) {
  const r: Record<string, string> = {};
  for (const i of e.issues) r[String(i.path[0])] ??= i.message;
  return r;
}

/** Après enregistrement d'une étape : étape suivante, ou retour à l'offre si le candidat postulait. */
async function suite(userId: string, etape: number, fd: FormData): Promise<never> {
  const postuler = String(fd.get("postuler") ?? "");
  const c = await recalculerCompletion(userId);
  revalidatePath("/candidat", "layout");
  const q = postuler ? `&postuler=${postuler}` : "";
  if (postuler && c.complet) redirect(`/candidat/postuler/${postuler}`);
  if (etape < 6) redirect(`/candidat/profil?etape=${etape + 1}${q}`);
  redirect(`/candidat/profil?etape=6&termine=1${q}`);
}

// ── Étape 1 : identité ─────────────────────────────────────
const schemaIdentite = z.object({
  prenom: z.string().trim().min(2, "Prénom requis.").max(60),
  nom: z.string().trim().min(2, "Nom requis.").max(60),
  sexe: optionnel(z.enum(["F", "M"])),
  dateNaissance: z
    .string()
    .min(1, "Date de naissance requise.")
    .transform((s) => new Date(`${s}T00:00:00Z`))
    .refine((d) => {
      const age = (Date.now() - d.getTime()) / (365.25 * 86_400_000);
      return age >= 16 && age <= 75;
    }, "Âge entre 16 et 75 ans attendu."),
  telephoneContact: telIvoirien,
  whatsapp: optionnel(telIvoirien),
  quartierId: z.string({ error: "Choisissez votre quartier." }).min(1, "Choisissez votre quartier."),
});

export async function enregistrerIdentite(_: EtatEtape, fd: FormData): Promise<EtatEtape> {
  const u = await exigerRole("CANDIDAT");
  const r = schemaIdentite.safeParse(Object.fromEntries(fd));
  if (!r.success) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: erreursDe(r.error) };
  const quartier = await prisma.quartier.findUnique({ where: { id: r.data.quartierId } });
  if (!quartier) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: { quartierId: "Quartier inconnu." } };

  const data: Prisma.CandidatUpdateInput = {
    prenom: r.data.prenom,
    nom: r.data.nom,
    sexe: r.data.sexe,
    dateNaissance: r.data.dateNaissance,
    telephoneContact: r.data.telephoneContact,
    whatsapp: r.data.whatsapp ?? r.data.telephoneContact,
    quartier: { connect: { id: quartier.id } },
    ville: { connect: { id: quartier.villeId } },
  };

  const photo = fd.get("photo") as File | null;
  if (photo && photo.size > 0) {
    const d = await deposer(photo, `candidats/${u.id}/photo`, { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" });
    if (!d.ok) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: { photo: d.erreur.replace("PDF, ", "") } };
    const ancienne = await prisma.candidat.findUnique({ where: { userId: u.id }, select: { photoUrl: true } });
    if (ancienne?.photoUrl) await stockage.supprimer(ancienne.photoUrl);
    data.photoUrl = d.cle;
  }

  await prisma.candidat.update({ where: { userId: u.id }, data });
  return suite(u.id, 1, fd);
}

// ── Étape 2 : métier recherché ─────────────────────────────
const schemaMetier = z.object({
  metiers: z.array(z.string()).min(1, "Choisissez au moins un métier.").max(3, "3 métiers maximum."),
  niveau: z.enum(["DEBUTANT", "JUNIOR", "CONFIRME", "EXPERT"], { error: "Indiquez votre expérience." }),
  disponibilite: z.enum(["IMMEDIATE", "SOUS_15_JOURS", "SOUS_1_MOIS", "EN_POSTE", "NON_DISPONIBLE"]),
  typesContrat: z.array(z.enum(["CDI", "CDD", "STAGE", "EXTRA"])).min(1, "Choisissez au moins un type de contrat."),
  pretentionSalariale: optionnel(z.coerce.number().int().min(30_000, "Montant mensuel en FCFA (minimum 30 000).").max(5_000_000)),
  presentation: z.string().trim().max(600, "600 caractères maximum."),
});

export async function enregistrerMetier(_: EtatEtape, fd: FormData): Promise<EtatEtape> {
  const u = await exigerRole("CANDIDAT");
  const r = schemaMetier.safeParse({
    metiers: fd.getAll("metiers"),
    niveau: fd.get("niveau") ?? undefined,
    disponibilite: fd.get("disponibilite"),
    typesContrat: fd.getAll("typesContrat"),
    pretentionSalariale: String(fd.get("pretentionSalariale") ?? "").replace(/\s/g, ""),
    presentation: fd.get("presentation") ?? "",
  });
  if (!r.success) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: erreursDe(r.error) };
  const d = r.data;
  await prisma.candidat.update({
    where: { userId: u.id },
    data: {
      metiers: { set: d.metiers.map((id) => ({ id })) },
      niveau: d.niveau,
      disponibilite: d.disponibilite,
      typesContrat: d.typesContrat,
      pretentionSalariale: d.pretentionSalariale,
      presentation: d.presentation || null,
    },
  });
  return suite(u.id, 2, fd);
}

// ── Étape 3 : expériences ──────────────────────────────────
const mois = (msg: string) =>
  z.string().regex(/^\d{4}-\d{2}$/, msg).transform((s) => new Date(`${s}-01T00:00:00Z`));

const schemaExperience = z
  .object({
    poste: z.string().trim().min(2, "Intitulé du poste requis.").max(80),
    metierId: optionnel(z.string()),
    etablissement: z.string().trim().min(2, "Établissement requis.").max(100),
    ville: z.string().trim().max(60),
    dateDebut: mois("Mois de début requis."),
    actuel: z.literal("on").optional(),
    dateFin: z.string().optional(),
    description: z.string().trim().max(500),
    referenceNom: z.string().trim().max(80),
    referenceTelephone: z.string().trim().max(30),
  })
  .transform((d, ctx) => {
    let fin: Date | null = null;
    if (!d.actuel) {
      if (!d.dateFin || !/^\d{4}-\d{2}$/.test(d.dateFin)) {
        ctx.addIssue({ code: "custom", path: ["dateFin"], message: "Mois de fin requis (ou cochez « poste actuel »)." });
        return z.NEVER;
      }
      fin = new Date(`${d.dateFin}-01T00:00:00Z`);
      if (fin < d.dateDebut) {
        ctx.addIssue({ code: "custom", path: ["dateFin"], message: "La fin doit être après le début." });
        return z.NEVER;
      }
    }
    return { ...d, dateFin: fin };
  });

export async function ajouterExperience(_: EtatEtape, fd: FormData): Promise<EtatEtape> {
  const u = await exigerRole("CANDIDAT");
  const r = schemaExperience.safeParse(Object.fromEntries(fd));
  if (!r.success) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: erreursDe(r.error) };
  const d = r.data;
  await prisma.experience.create({
    data: {
      candidatId: u.id,
      poste: d.poste,
      metierId: d.metierId,
      etablissement: d.etablissement,
      ville: d.ville || null,
      dateDebut: d.dateDebut,
      dateFin: d.dateFin,
      description: d.description || null,
      referenceNom: d.referenceNom || null,
      referenceTelephone: d.referenceTelephone ? normaliserTelephone(d.referenceTelephone) : null,
    },
  });
  await recalculerCompletion(u.id);
  revalidatePath("/candidat", "layout");
  return { n: Date.now(), ok: "Expérience ajoutée." };
}

export async function supprimerExperience(id: string) {
  const u = await exigerRole("CANDIDAT");
  await prisma.experience.deleteMany({ where: { id, candidatId: u.id } });
  await recalculerCompletion(u.id);
  revalidatePath("/candidat", "layout");
}

// ── Étape 4 : formations ───────────────────────────────────
const schemaFormation = z.object({
  intitule: z.string().trim().min(2, "Intitulé requis.").max(100),
  etablissement: z.string().trim().min(2, "Établissement requis.").max(100),
  annee: optionnel(z.coerce.number().int().min(1970, "Année invalide.").max(new Date().getFullYear() + 1, "Année invalide.")),
  diplomeObtenu: z.literal("on").optional(),
});

export async function ajouterFormation(_: EtatEtape, fd: FormData): Promise<EtatEtape> {
  const u = await exigerRole("CANDIDAT");
  const r = schemaFormation.safeParse(Object.fromEntries(fd));
  if (!r.success) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: erreursDe(r.error) };
  await prisma.formation.create({
    data: {
      candidatId: u.id,
      intitule: r.data.intitule,
      etablissement: r.data.etablissement,
      annee: r.data.annee,
      diplomeObtenu: r.data.diplomeObtenu === "on",
    },
  });
  await recalculerCompletion(u.id);
  revalidatePath("/candidat", "layout");
  return { n: Date.now(), ok: "Formation ajoutée." };
}

export async function supprimerFormation(id: string) {
  const u = await exigerRole("CANDIDAT");
  await prisma.formation.deleteMany({ where: { id, candidatId: u.id } });
  await recalculerCompletion(u.id);
  revalidatePath("/candidat", "layout");
}

// ── Étape 5 : compétences et langues ───────────────────────
const nettoyer = (v: FormDataEntryValue[]) =>
  [...new Set(v.flatMap((x) => String(x).split(",")).map((x) => x.trim()).filter(Boolean).map((x) => x.slice(0, 40)))];

export async function enregistrerCompetences(_: EtatEtape, fd: FormData): Promise<EtatEtape> {
  const u = await exigerRole("CANDIDAT");
  const langues = nettoyer([...fd.getAll("langues"), fd.get("autresLangues") ?? ""]);
  const competences = nettoyer([...fd.getAll("competences"), fd.get("autresCompetences") ?? ""]);
  const erreurs: Record<string, string> = {};
  if (!langues.length) erreurs.langues = "Indiquez au moins une langue.";
  if (!competences.length) erreurs.competences = "Indiquez au moins une compétence.";
  if (competences.length > 15) erreurs.competences = "15 compétences maximum.";
  if (Object.keys(erreurs).length) return { erreurs };
  await prisma.candidat.update({ where: { userId: u.id }, data: { langues, competences } });
  return suite(u.id, 5, fd);
}

// ── Étape 6 : documents ────────────────────────────────────
const TYPES_DOC = ["CNI", "PASSEPORT", "CV", "DIPLOME", "ATTESTATION_TRAVAIL", "CASIER_JUDICIAIRE", "CERTIFICAT_MEDICAL", "AUTRE"] as const;

export async function deposerDocument(_: EtatEtape, fd: FormData): Promise<EtatEtape> {
  const u = await exigerRole("CANDIDAT");
  const type = z.enum(TYPES_DOC).safeParse(fd.get("type"));
  if (!type.success) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: { type: "Choisissez le type de document." } };
  const nb = await prisma.document.count({ where: { candidatId: u.id } });
  if (nb >= 15) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: { fichier: "15 documents maximum. Supprimez-en un avant d'en ajouter." } };

  const d = await deposer(fd.get("fichier") as File | null, `candidats/${u.id}/documents`);
  if (!d.ok) return { n: Date.now(), valeurs: valeursDe(fd), erreurs: { fichier: d.erreur } };
  await prisma.document.create({
    data: { candidatId: u.id, type: type.data, nomFichier: d.nom, fichierUrl: d.cle, tailleOctets: d.taille, mimeType: d.mime },
  });
  await prisma.journalActivite.create({ data: { userId: u.id, action: "DOCUMENT_DEPOSE", cibleType: "DOCUMENT", details: { type: type.data } } });
  await recalculerCompletion(u.id);
  revalidatePath("/candidat", "layout");
  return { n: Date.now(), ok: "Document envoyé. Il sera contrôlé par votre conseiller." };
}

/** Un document déjà validé par l'agence ne peut plus être supprimé par le candidat. */
export async function supprimerDocument(id: string) {
  const u = await exigerRole("CANDIDAT");
  const doc = await prisma.document.findFirst({ where: { id, candidatId: u.id, statutControle: { not: "VALIDE" } } });
  if (!doc) return;
  await prisma.document.delete({ where: { id } });
  await stockage.supprimer(doc.fichierUrl);
  await recalculerCompletion(u.id);
  revalidatePath("/candidat", "layout");
}
