"use client";

import { useActionState, useState } from "react";
import { Send, Zap } from "lucide-react";
import { creerDemande, type EtatForm } from "../actions";
import { Bouton, cx } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

type Option = { id: string; libelle: string };
type GroupeVille = { ville: string; quartiers: { id: string; nom: string }[] };

const caseClasses = "flex cursor-pointer items-center gap-2.5 rounded-[8px] border border-bordure bg-surface px-3 py-2.5 text-[15px] has-[:checked]:border-primaire has-[:checked]:bg-primaire-50";

export function FormulaireDemande({ metiers, villes, avantages, quartierParDefaut }: { metiers: Option[]; villes: GroupeVille[]; avantages: readonly string[]; quartierParDefaut: string }) {
  const [etat, action, enCours] = useActionState<EtatForm, FormData>(creerDemande, {});
  const e = etat.erreurs ?? {};
  const v = (k: string, d = "") => (etat.valeurs ? String([etat.valeurs[k]].flat()[0] ?? "") : d);
  const vs = (k: string) => (etat.valeurs ? ([etat.valeurs[k]].flat().filter(Boolean) as string[]) : []);
  const [contrat, setContrat] = useState(v("contrat", "CDI"));

  return (
    <form key={etat.n} action={action} className="space-y-8" noValidate>
      {Object.keys(e).length > 0 && (
        <p role="alert" className="rounded-[8px] border border-erreur/30 bg-erreur-50 px-4 py-3 text-sm text-erreur">
          Certains champs sont à corriger ({Object.keys(e).length}).
        </p>
      )}

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-bold">Le poste</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="metierId" label="Métier" erreur={e.metierId}>
            <select id="metierId" name="metierId" defaultValue={v("metierId")} className="champ" {...ariaChamp("metierId", e.metierId)}>
              <option value="" disabled>Choisir…</option>
              {metiers.map((m) => <option key={m.id} value={m.id}>{m.libelle}</option>)}
            </select>
          </Champ>
          <Champ id="intitule" label="Intitulé du poste" erreur={e.intitule} aide="Ex. « Réceptionniste de nuit », « Chef de partie chaud ».">
            <input id="intitule" name="intitule" defaultValue={v("intitule")} className="champ" {...ariaChamp("intitule", e.intitule)} />
          </Champ>
          <Champ id="nombrePostes" label="Nombre de postes" erreur={e.nombrePostes}>
            <input id="nombrePostes" name="nombrePostes" type="number" min={1} max={50} defaultValue={v("nombrePostes", "1")} className="champ" {...ariaChamp("nombrePostes", e.nombrePostes)} />
          </Champ>
          <Champ id="dateDebutSouhaitee" label="Date de début souhaitée" optionnel erreur={e.dateDebutSouhaitee}>
            <input id="dateDebutSouhaitee" name="dateDebutSouhaitee" type="date" defaultValue={v("dateDebutSouhaitee")} className="champ" {...ariaChamp("dateDebutSouhaitee", e.dateDebutSouhaitee)} />
          </Champ>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-bold">Contrat et conditions</legend>
        <div>
          <p className="etiquette">Type de contrat</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Type de contrat">
            {[["CDI", "CDI"], ["CDD", "CDD"], ["EXTRA", "Extra / mission"], ["STAGE", "Stage"]].map(([val, l]) => (
              <label key={val} className={caseClasses}>
                <input type="radio" name="contrat" value={val} defaultChecked={contrat === val} onChange={() => setContrat(val)} className="size-4 accent-primaire" />
                {l}
              </label>
            ))}
          </div>
          {e.contrat && <p className="mt-1 text-sm text-erreur">{e.contrat}</p>}
        </div>
        {(contrat === "CDD" || contrat === "EXTRA") && (
          <Champ id="dureeContrat" label={contrat === "EXTRA" ? "Dates ou fréquence de la mission" : "Durée du CDD"} erreur={e.dureeContrat}>
            <input id="dureeContrat" name="dureeContrat" defaultValue={v("dureeContrat")} placeholder={contrat === "EXTRA" ? "Samedi 14 décembre, 18h–2h" : "6 mois"} className="champ" {...ariaChamp("dureeContrat", e.dureeContrat)} />
          </Champ>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="quartierId" label="Lieu de travail" erreur={e.quartierId}>
            <select id="quartierId" name="quartierId" defaultValue={v("quartierId", quartierParDefaut)} className="champ" {...ariaChamp("quartierId", e.quartierId)}>
              <option value="" disabled>Choisir…</option>
              {villes.map((g) => (
                <optgroup key={g.ville} label={g.ville}>
                  {g.quartiers.map((q) => <option key={q.id} value={q.id}>{q.nom}</option>)}
                </optgroup>
              ))}
            </select>
          </Champ>
          <Champ id="horaires" label="Horaires" erreur={e.horaires}>
            <input id="horaires" name="horaires" defaultValue={v("horaires")} placeholder="Ex. 7h–15h, 6j/7, repos le lundi" className="champ" {...ariaChamp("horaires", e.horaires)} />
          </Champ>
          <Champ id="salaireMin" label="Salaire mensuel minimum (FCFA)" optionnel erreur={e.salaireMin}>
            <input id="salaireMin" name="salaireMin" inputMode="numeric" defaultValue={v("salaireMin")} placeholder="120 000" className="champ" {...ariaChamp("salaireMin", e.salaireMin)} />
          </Champ>
          <Champ id="salaireMax" label="Salaire mensuel maximum (FCFA)" optionnel erreur={e.salaireMax}>
            <input id="salaireMax" name="salaireMax" inputMode="numeric" defaultValue={v("salaireMax")} placeholder="150 000" className="champ" {...ariaChamp("salaireMax", e.salaireMax)} />
          </Champ>
        </div>
        <fieldset>
          <legend className="etiquette">Avantages</legend>
          <div className="flex flex-wrap gap-2">
            {avantages.map((a) => (
              <label key={a} className={caseClasses}>
                <input type="checkbox" name="avantages" value={a} defaultChecked={vs("avantages").includes(a)} className="size-4 accent-primaire" />{a}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-bold">Détails pour votre conseiller</legend>
        <Champ id="description" label="Missions du poste" optionnel>
          <textarea id="description" name="description" rows={3} maxLength={1500} defaultValue={v("description")} className="champ" />
        </Champ>
        <Champ id="profilRecherche" label="Profil recherché" optionnel aide="Expérience, langues, qualités attendues…">
          <textarea id="profilRecherche" name="profilRecherche" rows={3} maxLength={1000} defaultValue={v("profilRecherche")} className="champ" />
        </Champ>
      </fieldset>

      {/* Valeur par défaut : la case cochée, placée après, l'emporte. */}
      <input type="hidden" name="urgence" value="NORMALE" />
      <label className={cx("flex cursor-pointer items-start gap-3 rounded-[12px] border p-4", "border-accent/40 bg-accent-50 has-[:checked]:border-accent")}>
        <input type="checkbox" name="urgence" value="URGENTE" defaultChecked={vs("urgence").includes("URGENTE")} className="mt-1 size-4 accent-accent" />
        <span>
          <span className="flex items-center gap-1.5 font-semibold"><Zap className="size-4 text-accent-600" aria-hidden />Recrutement urgent</span>
          <span className="text-sm text-texte-doux">Votre demande est traitée en priorité : présélection sous 24 h.</span>
        </span>
      </label>

      <div className="flex flex-col gap-3 border-t border-bordure pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-texte-doux">Votre conseiller valide la demande puis vous propose des candidats vérifiés.</p>
        <Bouton type="submit" variante="accent" taille="lg" disabled={enCours}>
          <Send className="size-4" aria-hidden /> {enCours ? "Envoi…" : "Envoyer la demande"}
        </Bouton>
      </div>
    </form>
  );
}
