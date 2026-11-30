import { Filter } from "lucide-react";
import type { FiltresOffres as F } from "@/lib/offres";
import { Bouton } from "@/components/ui";

type Props = {
  action: string;
  filtres: F;
  metiers: { slug: string; libelle: string; nb: number }[];
  villes: { id: string; nom: string }[];
};

/** Formulaire GET : fonctionne sans JavaScript, l'URL reste partageable. */
export function FiltresOffres({ action, filtres, metiers, villes }: Props) {
  return (
    <form action={action} className="carte overflow-hidden">
      <div className="flex items-center gap-2 bg-primaire px-4 py-3 font-semibold text-white">
        <Filter className="size-4" aria-hidden /> Filtrer les offres
      </div>
      <div className="space-y-6 p-4">
        <fieldset>
          <legend className="mb-2 font-semibold">Métier</legend>
          <div className="space-y-1.5">
            {metiers.map((m) => (
              <label key={m.slug} className="flex cursor-pointer items-center gap-2.5 text-[15px]">
                <input
                  type="checkbox"
                  name="metier"
                  value={m.slug}
                  defaultChecked={filtres.metiers?.includes(m.slug)}
                  className="size-4 accent-primaire"
                />
                <span className="flex-1">{m.libelle}</span>
                <span className="rounded bg-fond px-1.5 text-xs text-texte-doux ring-1 ring-bordure">{m.nb}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="ville" className="mb-2 block font-semibold">Ville</label>
          <select id="ville" name="ville" defaultValue={filtres.ville ?? ""} className="champ">
            <option value="">Toutes les villes</option>
            {villes.map((v) => <option key={v.id} value={v.id}>{v.nom}</option>)}
          </select>
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">Type de contrat</legend>
          <div className="space-y-1.5">
            {[["", "Tous"], ["CDI", "CDI"], ["CDD", "CDD"], ["EXTRA", "Extra"], ["STAGE", "Stage"]].map(([v, l]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2.5 text-[15px]">
                <input type="radio" name="contrat" value={v} defaultChecked={(filtres.contrat ?? "") === v} className="size-4 accent-primaire" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-3 rounded-[10px] bg-accent-50 p-3 font-medium ring-1 ring-accent/30">
          <input type="checkbox" name="urgent" value="1" defaultChecked={filtres.urgent} className="size-4 accent-accent" />
          Recrutements urgents uniquement
        </label>

        <input type="hidden" name="tri" value={filtres.tri ?? "recentes"} />
        <Bouton type="submit" className="w-full">Appliquer les filtres</Bouton>
      </div>
    </form>
  );
}
