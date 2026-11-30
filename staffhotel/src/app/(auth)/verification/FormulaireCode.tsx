"use client";

import { useActionState } from "react";
import { validerCode, type EtatVerification } from "./actions";
import { Alerte, Bouton } from "@/components/ui";

export function FormulaireCode({ userId }: { userId: string }) {
  const [etat, action, enCours] = useActionState<EtatVerification, FormData>(validerCode, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="u" value={userId} />
      {etat.erreur && <Alerte ton="erreur">{etat.erreur}</Alerte>}
      {etat.renvoye && (
        <Alerte ton="succes">
          Nouveau code envoyé.{etat.codeDev && <> (dev : <strong className="font-mono">{etat.codeDev}</strong>)</>}
        </Alerte>
      )}
      <div>
        <label htmlFor="code" className="etiquette">Code à 6 chiffres</label>
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          pattern="\d{6}"
          className="champ text-center font-mono text-2xl tracking-[0.5em]"
          placeholder="••••••"
        />
      </div>
      <Bouton type="submit" taille="lg" className="w-full" disabled={enCours}>Vérifier</Bouton>
      <Bouton type="submit" name="renvoyer" value="1" variante="fantome" className="w-full" disabled={enCours}>
        Renvoyer un code
      </Bouton>
    </form>
  );
}
