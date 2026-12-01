"use client";

import { useActionState } from "react";
import type { EtatForm } from "@/lib/formulaires";
import { Alerte, Bouton, cx } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

export type DefChamp = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "select" | "date" | "number" | "email" | "tel" | "password" | "radio";
  options?: { value: string; label: string }[];
  defaut?: string;
  optionnel?: boolean;
  aide?: string;
  placeholder?: string;
  pleineLargeur?: boolean;
};

/**
 * Petit formulaire générique du back-office : champs décrits en données
 * (sérialisables depuis un composant serveur), erreurs par champ, saisie
 * conservée après une erreur.
 */
export function FormulaireAction({
  action,
  champs = [],
  libelle,
  variante = "primaire",
  colonnes = 1,
  replie,
  className,
}: {
  action: (etat: EtatForm, fd: FormData) => Promise<EtatForm>;
  champs?: DefChamp[];
  libelle: string;
  variante?: "primaire" | "accent" | "contour" | "danger";
  colonnes?: 1 | 2 | 3;
  /** Si fourni : le formulaire est replié derrière ce bouton. */
  replie?: string;
  className?: string;
}) {
  const [etat, faire, enCours] = useActionState<EtatForm, FormData>(action, {});
  const e = etat.erreurs ?? {};
  const val = (c: DefChamp) => (etat.valeurs ? String([etat.valeurs[c.name]].flat()[0] ?? "") : (c.defaut ?? ""));
  const uid = (c: DefChamp) => `${c.name}-${libelle.replace(/\W/g, "").slice(0, 12)}`;

  const formulaire = (
    <form key={etat.n} action={faire} className={cx("space-y-3", className)} noValidate>
      {etat.ok && <Alerte ton="succes">{etat.ok}</Alerte>}
      {champs.length > 0 && (
        <div className={cx("grid gap-3", colonnes === 2 && "sm:grid-cols-2", colonnes === 3 && "sm:grid-cols-3")}>
          {champs.map((c) => {
            const id = uid(c);
            const err = e[c.name];
            const commun = { id, name: c.name, defaultValue: val(c), placeholder: c.placeholder, className: "champ", ...ariaChamp(id, err) };
            return (
              <div key={c.name} className={cx(c.pleineLargeur && "sm:col-span-full")}>
                {c.type === "radio" ? (
                  <fieldset>
                    <legend className="etiquette">{c.label}</legend>
                    <div className="flex flex-wrap gap-2">
                      {c.options?.map((o) => (
                        <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-[8px] border border-bordure bg-surface px-3 py-2 text-sm has-[:checked]:border-primaire has-[:checked]:bg-primaire-50">
                          <input type="radio" name={c.name} value={o.value} defaultChecked={val(c) === o.value} className="accent-primaire" />
                          {o.label}
                        </label>
                      ))}
                    </div>
                    {err && <p className="mt-1 text-sm text-erreur">{err}</p>}
                  </fieldset>
                ) : (
                  <Champ id={id} label={c.label} erreur={err} optionnel={c.optionnel} aide={c.aide}>
                    {c.type === "textarea" ? (
                      <textarea rows={3} {...commun} />
                    ) : c.type === "select" ? (
                      <select {...commun}>
                        {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    ) : (
                      <input type={c.type ?? "text"} {...commun} />
                    )}
                  </Champ>
                )}
              </div>
            );
          })}
        </div>
      )}
      {champs.length === 0 && Object.values(e)[0] && <Alerte ton="erreur">{Object.values(e)[0]}</Alerte>}
      <Bouton type="submit" variante={variante} taille="sm" disabled={enCours}>{enCours ? "Envoi…" : libelle}</Bouton>
    </form>
  );

  if (!replie) return formulaire;
  return (
    <details className="group">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-[8px] border border-bordure bg-surface px-3 py-2 text-sm font-semibold hover:bg-fond [&::-webkit-details-marker]:hidden">
        {replie}
      </summary>
      <div className="mt-3 rounded-[10px] bg-fond p-3 ring-1 ring-bordure">{formulaire}</div>
    </details>
  );
}
