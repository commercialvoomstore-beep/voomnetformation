import { ChevronDown, Filter } from "lucide-react";
import type { FiltresOffres as F } from "@/lib/offres";
import { Bouton } from "@/components/ui";

type Props = {
  action: string;
  filtres: F;
  metiers: { slug: string; libelle: string; nb: number }[];
  villes: { id: string; nom: string }[];
};

/**
 * Formulaire GET : fonctionne sans JavaScript, l'URL reste partageable.
 * Sur mobile, les filtres sont repliés pour laisser les offres visibles.
 */
export function FiltresOffres(props: Props) {
  const nbActifs = (props.filtres.metiers?.length ?? 0) + (props.filtres.ville ? 1 : 0) + (props.filtres.contrat ? 1 : 0) + (props.filtres.urgent ? 1 : 0);
  return (
    <>
      <details className="carte group overflow-hidden lg:hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 bg-primaire px-4 py-3 font-semibold text-white [&::-webkit-details-marker]:hidden">
          <Filter className="size-4" aria-hidden /> Filtrer les offres
          {nbActifs > 0 && <span className="rounded-full bg-accent px-2 text-xs">{nbActifs}</span>}
          <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <Corps {...props} prefixe="m-" />
      </details>
      <div className="carte hidden overflow-hidden lg:block">
        <div className="flex items-center gap-2 bg-primaire px-4 py-3 font-semibold text-white">
          <Filter className="size-4" aria-hidden /> Filtrer les offres
        </div>
        <Corps {...props} prefixe="" />
      </div>
    </>
  );
}

function Corps({ action, filtres, metiers, villes, prefixe }: Props & { prefixe: string }) {
  return (
    <form action={action}>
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
          <label htmlFor={`${prefixe}ville`} className="mb-2 block font-semibold">Ville</label>
          <select id={`${prefixe}ville`} name="ville" defaultValue={filtres.ville ?? ""} className="champ">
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
        <input type="hidden" name="f" value="1" />
        <Bouton type="submit" className="w-full">Appliquer les filtres</Bouton>
      </div>
    </form>
  );
}
