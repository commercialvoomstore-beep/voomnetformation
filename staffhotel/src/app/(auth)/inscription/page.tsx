import type { Metadata } from "next";
import Link from "next/link";
import { Building2, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TYPE_ETABLISSEMENT } from "@/lib/labels";
import { cx } from "@/components/ui";
import { FormulaireCandidat, FormulaireEmployeur } from "./Formulaires";

export const metadata: Metadata = { title: "Inscription" };

export default async function Inscription({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const mode = type === "employeur" ? "employeur" : type === "candidat" ? "candidat" : null;

  const onglets = [
    { v: "candidat", l: "Je cherche un emploi", i: UserRound },
    { v: "employeur", l: "Je recrute", i: Building2 },
  ] as const;

  return (
    <>
      <h1 className="text-3xl">Créer un compte</h1>
      <p className="mt-2 text-texte-doux">Choisissez votre type de compte.</p>

      <div className="mt-6 grid grid-cols-2 gap-3" role="tablist">
        {onglets.map(({ v, l, i: I }) => (
          <Link
            key={v}
            href={`/inscription?type=${v}`}
            role="tab"
            aria-selected={mode === v}
            className={cx(
              "flex flex-col items-center gap-2 rounded-[12px] border p-4 text-center text-sm font-semibold transition-colors",
              mode === v ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface hover:border-primaire/50",
            )}
          >
            <I className="size-6" aria-hidden />
            {l}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        {mode === "candidat" && (
          <FormulaireCandidat metiers={await prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" }, select: { id: true, libelle: true } })} />
        )}
        {mode === "employeur" && (
          <FormulaireEmployeur
            types={Object.entries(TYPE_ETABLISSEMENT).map(([id, libelle]) => ({ id, libelle }))}
            villes={(await prisma.ville.findMany({ orderBy: { ordre: "asc" }, include: { quartiers: { orderBy: { nom: "asc" } } } })).map((v) => ({
              ville: v.nom,
              quartiers: v.quartiers.map((q) => ({ id: q.id, nom: q.nom })),
            }))}
          />
        )}
      </div>

      <p className="mt-6 text-center text-sm text-texte-doux">
        Déjà inscrit(e) ? <Link href="/connexion" className="lien">Se connecter</Link>
      </p>
    </>
  );
}
