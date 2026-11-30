import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, FileText, MapPin } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { suiviCandidat, RETIRABLE } from "@/lib/suivi";
import { CONTRAT } from "@/lib/labels";
import { formatDate, formatDateHeure } from "@/lib/format";
import { Alerte, Badge, LienBouton, Vide } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { retirerCandidature } from "../actions";

export const metadata: Metadata = { title: "Mes candidatures" };

const selectDemande = {
  id: true,
  intitule: true,
  contrat: true,
  reference: true,
  quartier: { select: { nom: true } },
  ville: { select: { nom: true } },
  employeur: { select: { nomEtablissement: true } },
} as const;

const selectEntretiens = { orderBy: { date: "desc" as const }, take: 1, select: { date: true, lieu: true, modalite: true, resultat: true } };

export default async function MesCandidatures({ searchParams }: { searchParams: Promise<{ envoyee?: string; deja?: string }> }) {
  const u = await exigerRole("CANDIDAT");
  const { envoyee, deja } = await searchParams;

  const [candidatures, propositionsAgence] = await Promise.all([
    prisma.candidature.findMany({
      where: { candidatId: u.id },
      orderBy: { createdAt: "desc" },
      include: {
        demande: { select: selectDemande },
        proposition: { select: { statut: true, entretiens: selectEntretiens } },
      },
    }),
    // Candidats proposés directement par l'agence (sans candidature). Les présélections internes restent invisibles.
    prisma.proposition.findMany({
      where: { candidatId: u.id, candidatureId: null, statut: { notIn: ["PRESELECTIONNE", "RETIRE_PAR_AGENCE"] } },
      orderBy: { date: "desc" },
      include: { demande: { select: selectDemande }, entretiens: selectEntretiens },
    }),
  ]);

  const lignes = [
    ...candidatures.map((c) => ({
      id: c.id,
      origine: "Candidature" as const,
      date: c.createdAt,
      demande: c.demande,
      suivi: suiviCandidat(c.statut, c.proposition?.statut),
      entretien: c.proposition?.entretiens[0],
      retirable: RETIRABLE.includes(c.statut) && !c.proposition,
      retiree: c.statut === "RETIREE",
    })),
    ...propositionsAgence.map((p) => ({
      id: p.id,
      origine: "Proposé par l'agence" as const,
      date: p.date,
      demande: p.demande,
      suivi: suiviCandidat(null, p.statut),
      entretien: p.entretiens[0],
      retirable: false,
      retiree: false,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl">Mes candidatures</h1>
        <p className="mt-1 text-texte-doux">Suivez l&apos;avancement de vos candidatures et des propositions de l&apos;agence.</p>
      </div>

      {envoyee && (
        <Alerte ton="succes" titre="Candidature envoyée">
          Votre conseiller étudie votre profil pour cette offre. Vous serez prévenu(e) à chaque étape.
        </Alerte>
      )}
      {deja && <Alerte ton="info">Vous avez déjà postulé à cette offre.</Alerte>}

      {lignes.length ? (
        <ul className="space-y-3">
          {lignes.map((l) => {
            const lieu = l.demande.quartier?.nom ?? l.demande.ville.nom;
            const entretienAVenir = l.entretien && l.entretien.resultat === "EN_ATTENTE" && l.entretien.date > new Date();
            return (
              <li key={l.id} className={`carte p-4 sm:p-5 ${l.retiree ? "opacity-60" : ""}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm text-texte-doux">
                      {l.demande.employeur.nomEtablissement} · {l.origine} le {formatDate(l.date)}
                    </p>
                    <h2 className="mt-0.5 text-lg">
                      <Link href={`/offres/${l.demande.id}`} className="hover:text-primaire">{l.demande.intitule}</Link>
                    </h2>
                    <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-texte-doux">
                      <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{lieu}</span>
                      <span>{CONTRAT[l.demande.contrat]}</span>
                      <span>Réf. {l.demande.reference}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    <Badge ton={l.suivi.ton} className="px-2.5 py-1 text-sm">{l.suivi.label}</Badge>
                    {l.retirable && (
                      <form action={retirerCandidature.bind(null, l.id)}>
                        <BoutonEnvoi variante="fantome" className="h-8 px-2 text-sm text-erreur" enCours="…">Retirer</BoutonEnvoi>
                      </form>
                    )}
                  </div>
                </div>
                {entretienAVenir && l.entretien && (
                  <div className="mt-4 flex items-start gap-3 rounded-[10px] bg-succes-50 p-3 text-sm text-succes">
                    <CalendarClock className="mt-0.5 size-5 shrink-0" aria-hidden />
                    <div>
                      <p className="font-semibold">Entretien {formatDateHeure(l.entretien.date)}</p>
                      <p>{l.entretien.lieu}{l.entretien.modalite ? ` · ${l.entretien.modalite}` : ""}</p>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Vide
          icone={FileText}
          titre="Aucune candidature pour le moment"
          texte="Parcourez les offres et postulez en un clic avec votre profil."
          action={<LienBouton href="/candidat/tableau-de-bord" variante="accent">Voir les offres</LienBouton>}
        />
      )}
    </div>
  );
}
