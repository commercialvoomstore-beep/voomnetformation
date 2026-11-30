"use client";

import { useActionState } from "react";
import Link from "next/link";
import { inscrireCandidat, inscrireEmployeur, type EtatInscription } from "./actions";
import { Bouton } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

type Option = { id: string; libelle: string };
type GroupeVille = { ville: string; quartiers: { id: string; nom: string }[] };

function ChampTexte({ id, label, etat, type = "text", optionnel, aide, autoComplete, placeholder }: {
  id: string; label: string; etat: EtatInscription; type?: string; optionnel?: boolean; aide?: string; autoComplete?: string; placeholder?: string;
}) {
  const err = etat.erreurs?.[id];
  return (
    <Champ id={id} label={label} erreur={err} optionnel={optionnel} aide={aide}>
      <input
        id={id}
        name={id}
        type={type}
        className="champ"
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={type === "password" ? undefined : etat.valeurs?.[id]}
        {...ariaChamp(id, err)}
      />
    </Champ>
  );
}

function CaseCGU({ etat }: { etat: EtatInscription }) {
  const err = etat.erreurs?.cgu;
  return (
    <div>
      <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" name="cgu" className="mt-0.5 size-4 accent-primaire" {...ariaChamp("cgu", err)} />
        <span>
          J&apos;accepte les <Link href="/cgu" className="lien" target="_blank">CGU</Link> et la{" "}
          <Link href="/confidentialite" className="lien" target="_blank">politique de confidentialité</Link>.
        </span>
      </label>
      {err && <p id="cgu-erreur" className="mt-1 text-sm text-erreur">{err}</p>}
    </div>
  );
}

export function FormulaireCandidat({ metiers }: { metiers: Option[] }) {
  const [etat, action, enCours] = useActionState(inscrireCandidat, {});
  const err = etat.erreurs?.metierId;
  return (
    <form key={etat.n} action={action} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <ChampTexte id="prenom" label="Prénom" etat={etat} autoComplete="given-name" />
        <ChampTexte id="nom" label="Nom" etat={etat} autoComplete="family-name" />
      </div>
      <ChampTexte id="telephone" label="Téléphone (WhatsApp de préférence)" type="tel" etat={etat} autoComplete="tel" placeholder="07 00 00 00 00" aide="Un code de vérification vous sera envoyé." />
      <ChampTexte id="email" label="E-mail" type="email" optionnel etat={etat} autoComplete="email" />
      <Champ id="metierId" label="Métier recherché" erreur={err}>
        <select id="metierId" name="metierId" className="champ" defaultValue={etat.valeurs?.metierId ?? ""} {...ariaChamp("metierId", err)}>
          <option value="" disabled>Choisir…</option>
          {metiers.map((m) => <option key={m.id} value={m.id}>{m.libelle}</option>)}
        </select>
      </Champ>
      <ChampTexte id="motDePasse" label="Mot de passe" type="password" etat={etat} autoComplete="new-password" aide="8 caractères minimum, dont un chiffre." />
      <CaseCGU etat={etat} />
      <Bouton type="submit" variante="accent" taille="lg" className="w-full" disabled={enCours}>
        {enCours ? "Création…" : "Créer mon compte candidat"}
      </Bouton>
    </form>
  );
}

export function FormulaireEmployeur({ types, villes }: { types: Option[]; villes: GroupeVille[] }) {
  const [etat, action, enCours] = useActionState(inscrireEmployeur, {});
  const errQ = etat.erreurs?.quartierId;
  return (
    <form key={etat.n} action={action} className="space-y-4" noValidate>
      <ChampTexte id="nomEtablissement" label="Nom de l'établissement" etat={etat} autoComplete="organization" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="type" label="Type d'établissement">
          <select id="type" name="type" className="champ" defaultValue={etat.valeurs?.type ?? "HOTEL"}>
            {types.map((t) => <option key={t.id} value={t.id}>{t.libelle}</option>)}
          </select>
        </Champ>
        <Champ id="quartierId" label="Localisation" erreur={errQ}>
          <select id="quartierId" name="quartierId" className="champ" defaultValue={etat.valeurs?.quartierId ?? ""} {...ariaChamp("quartierId", errQ)}>
            <option value="" disabled>Choisir…</option>
            {villes.map((v) => (
              <optgroup key={v.ville} label={v.ville}>
                {v.quartiers.map((q) => <option key={q.id} value={q.id}>{q.nom}</option>)}
              </optgroup>
            ))}
          </select>
        </Champ>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ChampTexte id="contactNom" label="Nom du contact" etat={etat} autoComplete="name" />
        <ChampTexte id="contactFonction" label="Fonction" optionnel etat={etat} autoComplete="organization-title" placeholder="Responsable RH" />
      </div>
      <ChampTexte id="telephone" label="Téléphone" type="tel" etat={etat} autoComplete="tel" placeholder="07 00 00 00 00" />
      <ChampTexte id="email" label="E-mail professionnel" type="email" etat={etat} autoComplete="email" />
      <ChampTexte id="motDePasse" label="Mot de passe" type="password" etat={etat} autoComplete="new-password" aide="8 caractères minimum, dont un chiffre." />
      <CaseCGU etat={etat} />
      <Bouton type="submit" variante="accent" taille="lg" className="w-full" disabled={enCours}>
        {enCours ? "Création…" : "Créer mon compte employeur"}
      </Bouton>
      <p className="text-xs text-texte-doux">Votre compte sera activé après validation par notre équipe (en général sous 24 h ouvrées).</p>
    </form>
  );
}
