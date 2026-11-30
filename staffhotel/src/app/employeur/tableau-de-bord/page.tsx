import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, Clock, FileText, Timer, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { employeurCourant, propositionsPourEmployeur } from "@/lib/permissions";
import { DEMANDES_EN_COURS, PROPOSITIONS_VISIBLES_EMPLOYEUR } from "@/lib/pipeline";
import { statutDemandeEmployeur } from "@/lib/labels";
import { Alerte, Badge, CarteStat, LienBouton, TitreSection, Vide } from "@/components/ui";
import { CarteCandidatPropose } from "@/components/employeur/CarteCandidatPropose";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function TableauDeBordEmployeur({ searchParams }: { searchParams: Promise<{ bloque?: string }> }) {
  const { employeur: e, valide } = await employeurCourant();
  const { bloque } = await searchParams;
  const id = e.userId;

  const [enCours, nbProposes, placements, demandes, recents] = await Promise.all([
    prisma.demandePersonnel.count({ where: { employeurId: id, statut: { in: DEMANDES_EN_COURS } } }),
    valide ? prisma.proposition.count({ where: { demande: { employeurId: id }, statut: { in: PROPOSITIONS_VISIBLES_EMPLOYEUR } } }) : 0,
    prisma.placement.findMany({
      where: { proposition: { demande: { employeurId: id } } },
      select: { createdAt: true, proposition: { select: { demande: { select: { createdAt: true } } } } },
    }),
    prisma.demandePersonnel.findMany({
      where: { employeurId: id, statut: { in: DEMANDES_EN_COURS } },
      orderBy: [{ urgence: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: { _count: { select: { propositions: { where: { statut: { in: PROPOSITIONS_VISIBLES_EMPLOYEUR } } } } } },
    }),
    valide ? propositionsPourEmployeur(id, { take: 3 }) : Promise.resolve([]),
  ]);

  const delaiMoyen = placements.length
    ? Math.max(1, Math.round(placements.reduce((s, p) => s + (p.createdAt.getTime() - p.proposition.demande.createdAt.getTime()), 0) / placements.length / 86_400_000))
    : null;
  const lieu = [e.adresse, e.quartier?.nom].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      {bloque && <Alerte ton="ambre">Cette action sera disponible une fois votre compte validé par l&apos;agence.</Alerte>}

      <div>
        <h1 className="text-3xl sm:text-4xl">Tableau de bord</h1>
        <p className="mt-1 text-lg text-texte-doux">{e.nomEtablissement}{e.quartier ? ` – ${e.ville?.nom ?? ""}, ${e.quartier.nom}` : ""}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <CarteStat icone={CalendarDays} valeur={enCours} libelle={`Demande${enCours > 1 ? "s" : ""} en cours`} />
        <CarteStat icone={Users} valeur={nbProposes} libelle={`Candidat${nbProposes > 1 ? "s" : ""} proposé${nbProposes > 1 ? "s" : ""}`} />
        <CarteStat icone={CheckCircle2} valeur={placements.length} libelle="Placements confirmés depuis le début" ton="succes" />
        <CarteStat icone={Clock} valeur={delaiMoyen ? `${delaiMoyen} jour${delaiMoyen > 1 ? "s" : ""}` : "—"} libelle="Délai moyen de placement" ton="accent" />
      </div>

      <section className="flex flex-col gap-5 rounded-[12px] bg-primaire p-5 text-white sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Timer className="size-12 shrink-0 text-white/90" aria-hidden />
          <div>
            <h2 className="text-xl sm:text-2xl">Besoin de personnel rapidement ?</h2>
            <p className="text-white/80">Nous vous présélectionnons 3 à 5 candidats sous 24 h.</p>
          </div>
        </div>
        {valide ? (
          <LienBouton href="/employeur/nouvelle-demande" variante="accent" taille="lg" className="rounded-full px-6">
            Nouvelle demande de personnel <ArrowRight className="size-5" aria-hidden />
          </LienBouton>
        ) : (
          <p className="rounded-[10px] bg-white/10 px-4 py-3 text-sm">Disponible après validation de votre compte</p>
        )}
      </section>

      <section className="carte p-4 sm:p-5">
        <TitreSection
          icone={FileText}
          titre="Mes demandes en cours"
          action={<Link href="/employeur/demandes" className="lien inline-flex items-center gap-1 text-sm">Voir toutes mes demandes <ArrowRight className="size-4" aria-hidden /></Link>}
        />
        {demandes.length ? (
          <div className="-mx-4 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[680px] text-[15px]">
              <thead className="bg-creme text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">Poste</th>
                  <th className="px-4 py-3 font-semibold">Nombre de postes</th>
                  <th className="px-4 py-3 font-semibold">Urgence</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 font-semibold">Candidats proposés</th>
                  <th className="px-4 py-3 font-semibold"><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {demandes.map((d) => {
                  const s = statutDemandeEmployeur(d.statut);
                  return (
                    <tr key={d.id}>
                      <td className="px-4 py-3 font-medium">{d.intitule}</td>
                      <td className="px-4 py-3">{d.nombrePostes}</td>
                      <td className="px-4 py-3">{d.urgence === "URGENTE" ? <Badge ton="erreur">Urgent</Badge> : "—"}</td>
                      <td className="px-4 py-3"><Badge ton={s.ton}>{s.label}</Badge></td>
                      <td className="px-4 py-3">{d._count.propositions}</td>
                      <td className="px-4 py-3 text-right">
                        <LienBouton href={`/employeur/demandes/${d.id}`} variante="contour" taille="sm" className="w-24">Voir</LienBouton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-texte-doux">Aucune demande en cours.</p>
        )}
      </section>

      <section>
        <TitreSection
          icone={Users}
          titre="Candidats proposés récemment"
          action={valide && <Link href="/employeur/candidats-proposes" className="lien inline-flex items-center gap-1 text-sm">Voir tous les candidats <ArrowRight className="size-4" aria-hidden /></Link>}
        />
        {!valide ? (
          <Vide icone={Users} titre="Candidats visibles après validation" texte="Les profils proposés par l'agence apparaîtront ici une fois votre compte validé." />
        ) : recents.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recents.map((p) => <CarteCandidatPropose key={p.id} p={p} lieuParDefaut={lieu || e.nomEtablissement} compact />)}
          </div>
        ) : (
          <Vide icone={Users} titre="Pas encore de candidat proposé" texte="Dès qu'une demande est traitée, votre conseiller vous propose des profils vérifiés." />
        )}
      </section>
    </div>
  );
}
