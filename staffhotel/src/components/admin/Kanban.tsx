import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, Zap } from "lucide-react";
import type { StatutPipeline } from "@prisma/client";
import { depuis, joursDepuis } from "@/lib/format";
import { cx } from "@/components/ui";
import { deplacerDemande } from "@/app/admin/actions/demandes";

export type CarteKanban = {
  id: string;
  statut: StatutPipeline;
  intitule: string;
  nombrePostes: number;
  urgence: "NORMALE" | "URGENTE";
  statutChangeAt: Date;
  employeur: { nomEtablissement: string };
  conseiller: { prenom: string } | null;
};
export type Colonne = { titre: string; statuts: StatutPipeline[]; ton: "primaire" | "accent" | "succes" | "neutre" };

const ENTETE: Record<Colonne["ton"], string> = {
  primaire: "bg-primaire text-white",
  accent: "bg-accent text-white",
  succes: "bg-primaire-700 text-white",
  neutre: "bg-bordure text-texte",
};
const FINAUX: StatutPipeline[] = ["PLACEMENT_CONFIRME", "PERIODE_ESSAI", "PLACEMENT_DEFINITIF", "CLOTURE"];

/** Badge d'ancienneté dans la colonne : rouge si la demande stagne (≥ 5 jours avant placement). */
function Anciennete({ c }: { c: CarteKanban }) {
  const jours = joursDepuis(c.statutChangeAt);
  const final = FINAUX.includes(c.statut);
  const ton = final ? "bg-succes text-white" : jours >= 5 ? "bg-erreur-50 text-erreur ring-1 ring-erreur/30" : "bg-accent-50 text-accent-600 ring-1 ring-accent/30";
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", ton)}>
      <Clock className="size-3.5" aria-hidden />
      {final ? "Confirmé" : depuis(c.statutChangeAt)}
    </span>
  );
}

export function Kanban({ colonnes, cartes, deplacable = false, max }: { colonnes: Colonne[]; cartes: CarteKanban[]; deplacable?: boolean; max?: number }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
      <div className="flex gap-3" style={{ minWidth: `${colonnes.length * 236}px` }}>
        {colonnes.map((col) => {
          const liste = cartes.filter((c) => col.statuts.includes(c.statut));
          return (
            <section key={col.titre} className="flex w-56 shrink-0 flex-col overflow-hidden rounded-[12px] bg-fond ring-1 ring-bordure" aria-label={col.titre}>
              <header className={cx("flex items-center justify-between gap-2 px-3 py-2.5", ENTETE[col.ton])}>
                <h3 className="text-sm font-semibold">{col.titre}</h3>
                <span className="rounded-full bg-white/90 px-2 text-xs font-bold text-texte">{liste.length}</span>
              </header>
              <ul className="flex flex-1 flex-col gap-2 p-2">
                {liste.slice(0, max).map((c) => {
                  const i = colonnes.indexOf(col);
                  return (
                    <li key={c.id} className="relative rounded-[10px] bg-surface p-3 text-sm ring-1 ring-bordure hover:ring-primaire/40">
                      <p className="flex items-center gap-1 font-semibold">
                        {c.urgence === "URGENTE" && <Zap className="size-3.5 shrink-0 text-erreur" aria-label="Urgent" />}
                        <Link href={`/admin/demandes/${c.id}`} className="truncate after:absolute after:inset-0">{c.employeur.nomEtablissement}</Link>
                      </p>
                      <p className="truncate text-texte-doux">{c.intitule}</p>
                      <p className="text-texte-doux">{c.nombrePostes} poste{c.nombrePostes > 1 ? "s" : ""}{c.conseiller ? ` · ${c.conseiller.prenom}` : ""}</p>
                      <div className="mt-2 flex items-center justify-between gap-1">
                        <Anciennete c={c} />
                        {deplacable && (
                          <span className="relative z-10 flex gap-0.5">
                            {i > 0 && (
                              <form action={deplacerDemande.bind(null, c.id, -1)}>
                                <button className="rounded p-1 text-texte-doux hover:bg-fond hover:text-texte" aria-label={`Reculer ${c.intitule} (${c.employeur.nomEtablissement})`}>
                                  <ChevronLeft className="size-4" aria-hidden />
                                </button>
                              </form>
                            )}
                            {c.statut !== "CLOTURE" && (
                              <form action={deplacerDemande.bind(null, c.id, 1)}>
                                <button className="rounded p-1 text-texte-doux hover:bg-fond hover:text-texte" aria-label={`Avancer ${c.intitule} (${c.employeur.nomEtablissement})`}>
                                  <ChevronRight className="size-4" aria-hidden />
                                </button>
                              </form>
                            )}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
                {max && liste.length > max && (
                  <li className="px-1 text-center text-xs text-texte-doux">+ {liste.length - max} autre{liste.length - max > 1 ? "s" : ""}</li>
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const selectCarteKanban = {
  id: true,
  statut: true,
  intitule: true,
  nombrePostes: true,
  urgence: true,
  statutChangeAt: true,
  employeur: { select: { nomEtablissement: true } },
  conseiller: { select: { prenom: true } },
} as const;
