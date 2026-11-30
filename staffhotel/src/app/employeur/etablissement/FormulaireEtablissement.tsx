"use client";

import { useActionState } from "react";
import { enregistrerEtablissement, type EtatForm } from "../actions";
import { Alerte, Bouton } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

type GroupeVille = { ville: string; quartiers: { id: string; nom: string }[] };

export function FormulaireEtablissement({
  initial,
  types,
  villes,
}: {
  initial: Record<string, string>;
  types: { id: string; libelle: string }[];
  villes: GroupeVille[];
}) {
  const [etat, action, enCours] = useActionState<EtatForm, FormData>(enregistrerEtablissement, {});
  const e = etat.erreurs ?? {};
  const v = (k: string) => (etat.valeurs ? String([etat.valeurs[k]].flat()[0] ?? "") : (initial[k] ?? ""));
  const texte = (k: string, label: string, opts: { optionnel?: boolean; type?: string; aide?: string } = {}) => (
    <Champ id={k} label={label} erreur={e[k]} optionnel={opts.optionnel} aide={opts.aide}>
      <input id={k} name={k} type={opts.type ?? "text"} defaultValue={v(k)} className="champ" {...ariaChamp(k, e[k])} />
    </Champ>
  );

  return (
    <form key={etat.n} action={action} className="space-y-6" noValidate>
      {etat.ok && <Alerte ton="succes">{etat.ok}</Alerte>}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg font-bold">Établissement</legend>
        {texte("nomEtablissement", "Nom de l'établissement")}
        <Champ id="type" label="Type">
          <select id="type" name="type" defaultValue={v("type")} className="champ">
            {types.map((t) => <option key={t.id} value={t.id}>{t.libelle}</option>)}
          </select>
        </Champ>
        {texte("adresse", "Adresse", { optionnel: true })}
        <Champ id="quartierId" label="Localisation" erreur={e.quartierId}>
          <select id="quartierId" name="quartierId" defaultValue={v("quartierId")} className="champ" {...ariaChamp("quartierId", e.quartierId)}>
            <option value="" disabled>Choisir…</option>
            {villes.map((g) => (
              <optgroup key={g.ville} label={g.ville}>
                {g.quartiers.map((q) => <option key={q.id} value={q.id}>{q.nom}</option>)}
              </optgroup>
            ))}
          </select>
        </Champ>
        {texte("rccm", "N° RCCM", { optionnel: true, aide: "Accélère la validation de votre compte." })}
        <div className="sm:col-span-2">
          <Champ id="description" label="Présentation" optionnel>
            <textarea id="description" name="description" rows={3} maxLength={1000} defaultValue={v("description")} className="champ" />
          </Champ>
        </div>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg font-bold">Contact recrutement</legend>
        {texte("contactNom", "Nom")}
        {texte("contactFonction", "Fonction", { optionnel: true })}
        {texte("contactTelephone", "Téléphone", { type: "tel" })}
        {texte("contactEmail", "E-mail", { optionnel: true, type: "email" })}
      </fieldset>
      <div className="flex justify-end border-t border-bordure pt-5">
        <Bouton type="submit" variante="accent" disabled={enCours}>{enCours ? "Enregistrement…" : "Enregistrer"}</Bouton>
      </div>
    </form>
  );
}
