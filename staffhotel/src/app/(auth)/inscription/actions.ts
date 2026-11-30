"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normaliserTelephone } from "@/lib/format";
import { envoyerCode } from "@/lib/verification";
import { notifierAgence } from "@/lib/notifications";

export type EtatInscription = { erreurs?: Record<string, string>; global?: string; valeurs?: Record<string, string>; n?: number };

const telephone = z
  .string()
  .trim()
  .transform(normaliserTelephone)
  .refine((t) => /^\+225\d{10}$/.test(t), "Numéro ivoirien à 10 chiffres attendu (ex. 07 00 00 00 00).");
const motDePasse = z.string().min(8, "8 caractères minimum.").regex(/\d/, "Ajoutez au moins un chiffre.");
const cgu = z.literal("on", { error: "Vous devez accepter les CGU." });

const schemaCandidat = z.object({
  prenom: z.string().trim().min(2, "Prénom requis."),
  nom: z.string().trim().min(2, "Nom requis."),
  telephone,
  email: z.union([z.literal(""), z.email("E-mail invalide.")]),
  metierId: z.string({ error: "Choisissez un métier." }).min(1, "Choisissez un métier."),
  motDePasse,
  cgu,
});

const schemaEmployeur = z.object({
  nomEtablissement: z.string().trim().min(2, "Nom de l'établissement requis."),
  type: z.enum(["HOTEL", "RESTAURANT", "TRAITEUR", "EVENEMENTIEL", "BAR_LOUNGE", "RESIDENCE_HOTELIERE", "AUTRE"]),
  quartierId: z.string({ error: "Choisissez une localisation." }).min(1, "Choisissez une localisation."),
  contactNom: z.string().trim().min(2, "Nom du contact requis."),
  contactFonction: z.string().trim().optional(),
  telephone,
  email: z.email("E-mail professionnel requis."),
  motDePasse,
  cgu,
});

function erreursDe(e: z.ZodError) {
  const r: Record<string, string> = {};
  for (const i of e.issues) r[String(i.path[0])] ??= i.message;
  return r;
}

async function doublon(tel: string, email?: string): Promise<Record<string, string> | null> {
  const existe = await prisma.user.findFirst({
    where: { OR: [{ telephone: tel }, ...(email ? [{ email: email.toLowerCase() }] : [])] },
    select: { telephone: true },
  });
  if (!existe) return null;
  return existe.telephone === tel
    ? { telephone: "Ce numéro est déjà utilisé. Connectez-vous." }
    : { email: "Cet e-mail est déjà utilisé. Connectez-vous." };
}

export async function inscrireCandidat(_: EtatInscription, fd: FormData): Promise<EtatInscription> {
  const brut = Object.fromEntries(fd) as Record<string, string>;
  const { motDePasse: _mdp, ...valeurs } = brut;
  const r = schemaCandidat.safeParse(brut);
  if (!r.success) return { erreurs: erreursDe(r.error), valeurs, n: Date.now() };
  const d = r.data;
  const dbl = await doublon(d.telephone, d.email || undefined);
  if (dbl) return { erreurs: dbl, valeurs, n: Date.now() };

  const metier = await prisma.metier.findUnique({ where: { id: d.metierId } });
  const user = await prisma.user.create({
    data: {
      role: "CANDIDAT",
      telephone: d.telephone,
      email: d.email ? d.email.toLowerCase() : null,
      motDePasseHash: await bcrypt.hash(d.motDePasse, 10),
      candidat: {
        create: {
          prenom: d.prenom,
          nom: d.nom,
          telephoneContact: d.telephone,
          whatsapp: d.telephone,
          metiers: metier ? { connect: { id: metier.id } } : undefined,
          tauxCompletion: 10,
        },
      },
    },
  });
  await prisma.journalActivite.create({ data: { userId: user.id, action: "INSCRIPTION_CANDIDAT" } });
  await envoyerCode(user.id);
  redirect(`/verification?u=${user.id}`);
}

export async function inscrireEmployeur(_: EtatInscription, fd: FormData): Promise<EtatInscription> {
  const brut = Object.fromEntries(fd) as Record<string, string>;
  const { motDePasse: _mdp, ...valeurs } = brut;
  const r = schemaEmployeur.safeParse(brut);
  if (!r.success) return { erreurs: erreursDe(r.error), valeurs, n: Date.now() };
  const d = r.data;
  const dbl = await doublon(d.telephone, d.email);
  if (dbl) return { erreurs: dbl, valeurs, n: Date.now() };

  const quartier = await prisma.quartier.findUnique({ where: { id: d.quartierId } });
  if (!quartier) return { erreurs: { quartierId: "Localisation inconnue." }, valeurs, n: Date.now() };

  const user = await prisma.user.create({
    data: {
      role: "EMPLOYEUR",
      telephone: d.telephone,
      email: d.email.toLowerCase(),
      motDePasseHash: await bcrypt.hash(d.motDePasse, 10),
      employeur: {
        create: {
          nomEtablissement: d.nomEtablissement,
          type: d.type,
          villeId: quartier.villeId,
          quartierId: quartier.id,
          contactNom: d.contactNom,
          contactFonction: d.contactFonction || null,
          contactTelephone: d.telephone,
          contactEmail: d.email.toLowerCase(),
        },
      },
    },
  });
  await prisma.journalActivite.create({ data: { userId: user.id, action: "INSCRIPTION_EMPLOYEUR" } });
  await notifierAgence(
    "SYSTEME",
    "Nouveau compte employeur à valider",
    `${d.nomEtablissement} (${quartier.nom}) vient de s'inscrire.`,
    "/admin/employeurs",
  );
  await envoyerCode(user.id);
  redirect(`/verification?u=${user.id}`);
}
