import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Briefcase, MapPin, Send } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { whereOffrePublique } from "@/lib/offres";
import { recalculerCompletion } from "@/lib/candidat";
import { CONTRAT } from "@/lib/labels";
import { formatSalaire } from "@/lib/format";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { postuler } from "../../actions";

export const metadata: Metadata = { title: "Postuler" };

// Arrivée depuis la fiche publique d'une offre : confirmation en un clic.
export default async function Postuler({ params }: { params: Promise<{ id: string }> }) {
  const u = await exigerRole("CANDIDAT");
  const { id } = await params;
  const offre = await prisma.demandePersonnel.findFirst({
    where: { id, ...whereOffrePublique },
    include: { employeur: { select: { nomEtablissement: true } }, quartier: true, ville: true },
  });
  if (!offre) notFound();

  const deja = await prisma.candidature.findUnique({ where: { demandeId_candidatId: { demandeId: id, candidatId: u.id } } });
  if (deja && deja.statut !== "RETIREE") redirect(`/candidat/candidatures?deja=${deja.id}`);

  const completion = await recalculerCompletion(u.id);
  if (!completion.complet) redirect(`/candidat/profil?etape=${completion.premiereManquante}&postuler=${id}`);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href={`/offres/${id}`} className="inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
        <ArrowLeft className="size-4" aria-hidden /> Retour à l&apos;offre
      </Link>
      <div className="carte mt-4 p-5 sm:p-8">
        <p className="text-sm text-texte-doux">{offre.employeur.nomEtablissement}</p>
        <h1 className="mt-1 text-2xl">{offre.intitule}</h1>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-texte-doux">
          <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{offre.quartier?.nom ?? offre.ville.nom}</span>
          <span className="inline-flex items-center gap-1"><Briefcase className="size-4" aria-hidden />{CONTRAT[offre.contrat]}</span>
          <span>{formatSalaire(offre.salaireMin, offre.salaireMax)}</span>
        </p>

        <form action={postuler.bind(null, id)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="message" className="etiquette">
              Un mot pour votre conseiller <span className="font-normal text-texte-doux">(facultatif)</span>
            </label>
            <textarea id="message" name="message" rows={4} maxLength={1000} className="champ" placeholder="Disponibilités, motivation pour ce poste…" />
          </div>
          <p className="text-sm text-texte-doux">
            Votre profil complet est transmis à l&apos;agence, pas directement à l&apos;employeur. Vos coordonnées ne sont communiquées qu&apos;avec l&apos;accord de votre conseiller.
          </p>
          <BoutonEnvoi className="w-full sm:w-auto"><Send className="size-4" aria-hidden /> Confirmer ma candidature</BoutonEnvoi>
        </form>
      </div>
    </div>
  );
}
