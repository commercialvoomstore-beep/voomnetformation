import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { StatutPlacement } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORDRE_PIPELINE } from "@/lib/pipeline";
import { PIPELINE, STATUT_PLACEMENT } from "@/lib/labels";
import { formatDate, formatFCFA, ilYaJours } from "@/lib/format";
import { Badge, cx } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { Kanban, selectCarteKanban, type Colonne } from "@/components/admin/Kanban";
import { changerPlacement } from "../actions/gestion";

export const metadata: Metadata = { title: "Placements" };

const TON_COLONNE: Record<string, Colonne["ton"]> = { primaire: "primaire", accent: "accent", ambre: "accent", succes: "succes", neutre: "neutre" };
const COLONNES: Colonne[] = PIPELINE.map((p) => ({ titre: p.label, statuts: [p.statut], ton: TON_COLONNE[p.ton] ?? "primaire" }));

const SUITES: Partial<Record<StatutPlacement, { statut: StatutPlacement; libelle: string; variante: "primaire" | "contour" | "danger" }[]>> = {
  CONFIRME: [
    { statut: "PERIODE_ESSAI", libelle: "A pris son poste", variante: "primaire" },
    { statut: "ROMPU_PERIODE_ESSAI", libelle: "Désistement", variante: "danger" },
  ],
  PERIODE_ESSAI: [
    { statut: "DEFINITIF", libelle: "Essai concluant", variante: "primaire" },
    { statut: "ROMPU_PERIODE_ESSAI", libelle: "Essai rompu", variante: "danger" },
  ],
};

export default async function Placements({ searchParams }: { searchParams: Promise<{ miennes?: string; clotures?: string }> }) {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const sp = await searchParams;
  const miennes = sp.miennes === "1";
  const avecClotures = sp.clotures === "1";

  const [cartes, suivis] = await Promise.all([
    prisma.demandePersonnel.findMany({
      where: {
        ...(miennes ? { conseillerId: u.id } : {}),
        ...(avecClotures ? {} : { OR: [{ statut: { not: "CLOTURE" } }, { statutChangeAt: { gte: ilYaJours(30) } }] }),
      },
      select: selectCarteKanban,
      orderBy: [{ urgence: "desc" }, { statutChangeAt: "asc" }],
    }),
    prisma.placement.findMany({
      where: { statut: { in: ["CONFIRME", "PERIODE_ESSAI"] }, ...(miennes ? { proposition: { demande: { conseillerId: u.id } } } : {}) },
      orderBy: { dateDebut: "asc" },
      include: { proposition: { include: { candidat: { select: { prenom: true, nom: true } }, demande: { select: { id: true, intitule: true, employeur: { select: { nomEtablissement: true } } } } } } },
    }),
  ]);
  cartes.sort((a, b) => ORDRE_PIPELINE.indexOf(a.statut) - ORDRE_PIPELINE.indexOf(b.statut));
  const filtre = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ miennes: miennes ? "1" : undefined, clotures: avecClotures ? "1" : undefined, ...p }).filter(([, v]) => v) as [string, string][]);
    return `/admin/placements?${s}`;
  };
  const aujourdhui = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Pipeline de placement</h1>
          <p className="mt-1 text-texte-doux">Les flèches d&apos;une carte la font changer de colonne ; chaque déplacement est horodaté et attribué.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href={filtre({ miennes: miennes ? undefined : "1" })} className={cx("rounded-full border px-3 py-1.5 font-semibold", miennes ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface")}>Mes dossiers</Link>
          <Link href={filtre({ clotures: avecClotures ? undefined : "1" })} className={cx("rounded-full border px-3 py-1.5 font-semibold", avecClotures ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface")}>Tout l&apos;historique</Link>
        </div>
      </div>

      <Kanban colonnes={COLONNES} cartes={cartes} deplacable />

      <section className="carte p-5">
        <h2 className="mb-1 text-xl">Suivi des prises de poste et périodes d&apos;essai</h2>
        <p className="mb-4 text-sm text-texte-doux">Mettez à jour chaque placement : la demande avance (ou repart en recherche) automatiquement.</p>
        {suivis.length ? (
          <ul className="divide-y divide-bordure">
            {suivis.map((pl) => {
              const enRetard = pl.finPeriodeEssai && pl.statut === "PERIODE_ESSAI" && pl.finPeriodeEssai < aujourdhui;
              return (
                <li key={pl.id} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {pl.proposition.candidat.prenom} {pl.proposition.candidat.nom}
                      <span className="font-normal text-texte-doux"> · {pl.proposition.demande.employeur.nomEtablissement} · </span>
                      <Link href={`/admin/demandes/${pl.proposition.demande.id}`} className="lien font-normal">{pl.proposition.demande.intitule}</Link>
                    </p>
                    <p className="text-sm text-texte-doux">
                      Début {formatDate(pl.dateDebut)} · {formatFCFA(pl.salaireConvenu)}/mois
                      {pl.finPeriodeEssai && ` · fin d'essai ${formatDate(pl.finPeriodeEssai)}`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {enRetard && <Badge ton="erreur" icone={AlertTriangle}>Essai terminé : à confirmer</Badge>}
                    <Badge ton={STATUT_PLACEMENT[pl.statut].ton}>{STATUT_PLACEMENT[pl.statut].label}</Badge>
                    {SUITES[pl.statut]?.map((s) => (
                      <form key={s.statut} action={changerPlacement.bind(null, pl.id, s.statut)}>
                        <BoutonEnvoi variante={s.variante} className="h-9 px-3 text-sm" enCours="…">{s.libelle}</BoutonEnvoi>
                      </form>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-texte-doux">Aucun placement en cours de suivi.</p>
        )}
      </section>
    </div>
  );
}
