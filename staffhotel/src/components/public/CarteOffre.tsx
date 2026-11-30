import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, Briefcase, Bus, Calendar, Gift, House, MapPin, UtensilsCrossed } from "lucide-react";
import type { Offre } from "@/lib/offres";
import { CONTRAT } from "@/lib/labels";
import { formatDate, formatFCFA } from "@/lib/format";
import { Badge, classesBouton } from "@/components/ui";
import { MetierIcone } from "./MetierIcone";

const ICONE_AVANTAGE: Record<string, typeof Gift> = { Repas: UtensilsCrossed, Transport: Bus, Logement: House };

/** `action` remplace le bouton « Voir l'offre » (ex. formulaire « Postuler » dans l'espace candidat). */
export function CarteOffre({ offre, action }: { offre: Offre; action?: ReactNode }) {
  const lieu = offre.quartier?.nom ?? offre.ville.nom;
  return (
    <article className="carte relative flex flex-col gap-4 p-4 transition-colors hover:border-primaire/40 sm:flex-row sm:items-center sm:p-5">
      <div className="flex size-16 shrink-0 items-center justify-center rounded-[10px] bg-primaire-50 text-primaire sm:size-20">
        <MetierIcone nom={offre.metier.icone} className="size-8 sm:size-9" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-texte-doux">{offre.employeur.nomEtablissement}</span>
          {offre.urgence === "URGENTE" && <Badge ton="accent" icone={BadgeCheck}>Urgent</Badge>}
        </div>
        <h3 className="mt-0.5 text-lg">
          <Link href={`/offres/${offre.id}`} className="after:absolute after:inset-0 hover:text-primaire">
            {offre.intitule}
          </Link>
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-texte-doux">
          <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{lieu}</span>
          <span className="inline-flex items-center gap-1"><Briefcase className="size-4" aria-hidden />{CONTRAT[offre.contrat]}</span>
          {offre.publieeAt && (
            <span className="inline-flex items-center gap-1"><Calendar className="size-4" aria-hidden />Publié le {formatDate(offre.publieeAt)}</span>
          )}
        </div>
        {offre.avantages.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {offre.avantages.map((a) => {
              const I = ICONE_AVANTAGE[a] ?? Gift;
              return (
                <li key={a} className="inline-flex items-center gap-1 rounded-md bg-fond px-2 py-1 text-xs font-medium ring-1 ring-bordure">
                  <I className="size-3.5 text-primaire" aria-hidden />{a}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-bordure pt-3 sm:w-52 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
        <div className="sm:text-right">
          <div className="font-bold">{offre.salaireMax ? formatFCFA(offre.salaireMax) : "Selon profil"}</div>
          {offre.salaireMax && <div className="text-xs text-texte-doux">/ mois</div>}
        </div>
        {action ? (
          <div className="relative z-10">{action}</div>
        ) : (
          <span className={classesBouton("accent", "md", "pointer-events-none")}>Voir l&apos;offre</span>
        )}
      </div>
    </article>
  );
}
