import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { employeurCourant } from "@/lib/permissions";
import { DEMANDES_EN_COURS, DEMANDES_POURVUES, PROPOSITIONS_VISIBLES_EMPLOYEUR } from "@/lib/pipeline";
import { CONTRAT, statutDemandeEmployeur } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { Badge, LienBouton, Vide, cx } from "@/components/ui";

export const metadata: Metadata = { title: "Mes demandes" };

const ONGLETS = {
  "en-cours": { label: "En cours", where: { statut: { in: DEMANDES_EN_COURS } } },
  pourvues: { label: "Pourvues", where: { statut: { in: DEMANDES_POURVUES } } },
  cloturees: { label: "Clôturées", where: { statut: "CLOTURE" } },
  toutes: { label: "Toutes", where: {} },
} satisfies Record<string, { label: string; where: Prisma.DemandePersonnelWhereInput }>;
type Onglet = keyof typeof ONGLETS;

export default async function MesDemandes({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  const { employeur: e, valide } = await employeurCourant();
  const { onglet: o } = await searchParams;
  const onglet: Onglet = o && o in ONGLETS ? (o as Onglet) : "en-cours";

  const [demandes, comptes] = await Promise.all([
    prisma.demandePersonnel.findMany({
      where: { employeurId: e.userId, ...ONGLETS[onglet].where },
      orderBy: { createdAt: "desc" },
      include: {
        metier: { select: { libelle: true } },
        _count: { select: { propositions: { where: { statut: { in: PROPOSITIONS_VISIBLES_EMPLOYEUR } } } } },
      },
    }),
    Promise.all(
      (Object.keys(ONGLETS) as Onglet[]).map(async (k) => [k, await prisma.demandePersonnel.count({ where: { employeurId: e.userId, ...ONGLETS[k].where } })] as const),
    ),
  ]);
  const nb = Object.fromEntries(comptes);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Mes demandes</h1>
          <p className="mt-1 text-texte-doux">Suivez l&apos;avancement de chacune de vos demandes de personnel.</p>
        </div>
        {valide && <LienBouton href="/employeur/nouvelle-demande" variante="accent"><Plus className="size-4" aria-hidden />Nouvelle demande</LienBouton>}
      </div>

      <nav className="flex gap-1 overflow-x-auto border-b border-bordure" aria-label="Filtrer les demandes">
        {(Object.keys(ONGLETS) as Onglet[]).map((k) => (
          <Link
            key={k}
            href={`/employeur/demandes?onglet=${k}`}
            aria-current={onglet === k ? "page" : undefined}
            className={cx(
              "-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap",
              onglet === k ? "border-primaire text-primaire" : "border-transparent text-texte-doux hover:text-texte",
            )}
          >
            {ONGLETS[k].label}
            <span className="rounded-full bg-fond px-2 text-xs ring-1 ring-bordure">{nb[k]}</span>
          </Link>
        ))}
      </nav>

      {demandes.length ? (
        <ul className="grid gap-3">
          {demandes.map((d) => {
            const s = statutDemandeEmployeur(d.statut);
            return (
              <li key={d.id} className="carte relative flex flex-col gap-3 p-4 hover:border-primaire/40 sm:flex-row sm:items-center sm:p-5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-texte-doux">{d.reference} · créée le {formatDate(d.createdAt)}</p>
                  <h2 className="mt-0.5 text-lg">
                    <Link href={`/employeur/demandes/${d.id}`} className="after:absolute after:inset-0">{d.intitule}</Link>
                  </h2>
                  <p className="mt-1 text-sm text-texte-doux">
                    {d.metier.libelle} · {d.nombrePostes} poste{d.nombrePostes > 1 ? "s" : ""} · {CONTRAT[d.contrat]}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {d.urgence === "URGENTE" && <Badge ton="erreur">Urgent</Badge>}
                  <Badge ton={s.ton}>{s.label}</Badge>
                  <span className="text-sm text-texte-doux">{d._count.propositions} candidat{d._count.propositions > 1 ? "s" : ""}</span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Vide
          icone={FileText}
          titre="Aucune demande dans cette catégorie"
          action={valide ? <LienBouton href="/employeur/nouvelle-demande" variante="accent">Faire une demande</LienBouton> : undefined}
        />
      )}
    </div>
  );
}
