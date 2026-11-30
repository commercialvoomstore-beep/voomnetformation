"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { envoyerContact, type EtatContact } from "./actions";
import { Alerte, Bouton } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

export function FormulaireContact() {
  const [etat, action, enCours] = useActionState<EtatContact, FormData>(envoyerContact, {});
  const e = etat.erreurs ?? {};
  const v = etat.valeurs ?? {};

  if (etat.ok) {
    return (
      <Alerte ton="succes" titre="Message envoyé">
        Merci ! Un conseiller vous recontacte dans la journée ouvrée.
      </Alerte>
    );
  }

  return (
    <form key={etat.n} action={action} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="nom" label="Nom et prénom" erreur={e.nom}>
          <input id="nom" name="nom" defaultValue={v.nom} className="champ" autoComplete="name" {...ariaChamp("nom", e.nom)} />
        </Champ>
        <Champ id="telephone" label="Téléphone" erreur={e.telephone}>
          <input id="telephone" name="telephone" defaultValue={v.telephone} type="tel" className="champ" autoComplete="tel" placeholder="07 00 00 00 00" {...ariaChamp("telephone", e.telephone)} />
        </Champ>
      </div>
      <Champ id="email" label="E-mail" optionnel erreur={e.email}>
        <input id="email" name="email" defaultValue={v.email} type="email" className="champ" autoComplete="email" {...ariaChamp("email", e.email)} />
      </Champ>
      <Champ id="profil" label="Vous êtes">
        <select id="profil" name="profil" className="champ" defaultValue={v.profil ?? "employeur"}>
          <option value="employeur">Un employeur (hôtel, restaurant…)</option>
          <option value="candidat">Un candidat</option>
          <option value="autre">Autre</option>
        </select>
      </Champ>
      <Champ id="message" label="Votre message" erreur={e.message}>
        <textarea id="message" name="message" defaultValue={v.message} rows={5} className="champ" {...ariaChamp("message", e.message)} />
      </Champ>
      <Bouton type="submit" disabled={enCours}>
        <Send className="size-4" aria-hidden /> {enCours ? "Envoi…" : "Envoyer"}
      </Bouton>
    </form>
  );
}
