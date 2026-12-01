"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifier } from "@/lib/notifications";
import { echec, reussite, type EtatForm } from "@/lib/formulaires";

const agence = () => exigerRole("ADMIN", "CONSEILLER");
const journal = (userId: string, action: string, cibleType: string, cibleId: string, details?: object) =>
  prisma.journalActivite.create({ data: { userId, action, cibleType, cibleId, details } });

// ── Badge de vérification ──────────────────────────────────
const schemaVerif = z.object({
  statut: z.enum(["NON_VERIFIE", "EN_COURS", "VERIFIE", "REFUSE"]),
  motif: z.string().trim().max(300),
});

export async function definirVerification(candidatId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await agence();
  const r = schemaVerif.safeParse({ statut: fd.get("statut"), motif: fd.get("motif") ?? "" });
  if (!r.success) return echec(r.error, fd);
  const { statut, motif } = r.data;

  if (statut === "VERIFIE") {
    // On ne délivre le badge que si l'identité et le CV ont été contrôlés.
    const docs = await prisma.document.findMany({ where: { candidatId, statutControle: "VALIDE" }, select: { type: true } });
    const ok = docs.some((d) => d.type === "CNI" || d.type === "PASSEPORT") && docs.some((d) => d.type === "CV");
    if (!ok) return echec({ statut: "Validez d'abord une pièce d'identité et un CV (section Documents)." }, fd);
  }
  if (statut === "REFUSE" && !motif) return echec({ motif: "Indiquez le motif, il sera communiqué au candidat." }, fd);

  await prisma.candidat.update({
    where: { userId: candidatId },
    data: {
      statutVerification: statut,
      dateVerification: statut === "VERIFIE" ? new Date() : null,
      verifieParId: statut === "VERIFIE" ? u.id : null,
    },
  });
  await journal(u.id, `CANDIDAT_${statut}`, "CANDIDAT", candidatId, motif ? { motif } : undefined);
  if (statut === "VERIFIE") {
    await notifier(candidatId, "PROFIL_VERIFIE", "Votre profil est vérifié", "Vous êtes désormais prioritaire auprès des employeurs partenaires.", "/candidat/tableau-de-bord");
  } else if (statut === "REFUSE") {
    await notifier(candidatId, "SYSTEME", "Vérification de votre profil", `Votre profil n'a pas pu être vérifié : ${motif}. Vous pouvez le compléter et redemander la vérification.`, "/candidat/profil");
  }
  revalidatePath("/admin", "layout");
  return reussite("Statut de vérification mis à jour.");
}

// ── Contrôle des documents ─────────────────────────────────
export async function controlerDocument(documentId: string, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await agence();
  const decision = fd.get("decision");
  const motif = String(fd.get("motif") ?? "").trim().slice(0, 200);
  if (decision !== "VALIDE" && decision !== "REFUSE") return {};
  if (decision === "REFUSE" && !motif) return echec({ motif: "Motif requis (ex. « photo illisible »)." }, fd);
  const doc = await prisma.document.update({
    where: { id: documentId },
    data: { statutControle: decision, motifRefus: decision === "REFUSE" ? motif : null, controleAt: new Date() },
  });
  await journal(u.id, `DOCUMENT_${decision}`, "DOCUMENT", documentId);
  if (decision === "REFUSE") {
    await notifier(doc.candidatId, "SYSTEME", "Document à renvoyer", `Un de vos documents a été refusé : ${motif}.`, "/candidat/profil?etape=6");
  }
  revalidatePath("/admin", "layout");
  return reussite(decision === "VALIDE" ? "Document validé." : "Document refusé.");
}

export async function basculerReference(experienceId: string) {
  const u = await agence();
  const x = await prisma.experience.findUniqueOrThrow({ where: { id: experienceId } });
  await prisma.experience.update({ where: { id: experienceId }, data: { referenceVerifiee: !x.referenceVerifiee } });
  await journal(u.id, x.referenceVerifiee ? "REFERENCE_ANNULEE" : "REFERENCE_VERIFIEE", "EXPERIENCE", experienceId);
  revalidatePath("/admin", "layout");
}

// ── Notes internes (jamais visibles par le candidat ni l'employeur) ─
export async function ajouterNote(cible: { candidatId?: string; demandeId?: string }, _: EtatForm, fd: FormData): Promise<EtatForm> {
  const u = await agence();
  const contenu = String(fd.get("contenu") ?? "").trim();
  if (contenu.length < 3) return echec({ contenu: "Note trop courte." }, fd);
  await prisma.noteInterne.create({ data: { conseillerId: u.id, contenu: contenu.slice(0, 2000), ...cible } });
  revalidatePath("/admin", "layout");
  return reussite("Note ajoutée.");
}
