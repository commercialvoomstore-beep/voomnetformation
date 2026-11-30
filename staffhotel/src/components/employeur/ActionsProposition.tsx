"use client";

import { useActionState } from "react";
import { CalendarPlus, MessageSquareText, UserX } from "lucide-react";
import { ecarterCandidat, planifierEntretien, retourEntretien, type EtatForm } from "@/app/employeur/actions";
import { Alerte, Bouton, cx } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

const resume = "flex cursor-pointer list-none items-center justify-center gap-2 rounded-[8px] px-4 py-2.5 text-sm font-semibold [&::-webkit-details-marker]:hidden";

function demainA10h() {
  const d = new Date(Date.now() + 86_400_000);
  return `${d.toISOString().slice(0, 10)}T10:00`;
}

export function PlanifierEntretien({ propositionId, lieuParDefaut }: { propositionId: string; lieuParDefaut: string }) {
  const [etat, action, enCours] = useActionState<EtatForm, FormData>(planifierEntretien.bind(null, propositionId), {});
  const e = etat.erreurs ?? {};
  const v = (k: string, d = "") => String([etat.valeurs?.[k]].flat()[0] ?? d);
  if (etat.ok) return <Alerte ton="succes">{etat.ok}</Alerte>;
  return (
    <details className="group flex-1">
      <summary className={cx(resume, "bg-primaire text-white hover:bg-primaire-700")}>
        <CalendarPlus className="size-4" aria-hidden /> Planifier un entretien
      </summary>
      <form key={etat.n} action={action} className="mt-3 space-y-3 rounded-[10px] bg-fond p-3 ring-1 ring-bordure" noValidate>
        <Champ id={`date-${propositionId}`} label="Date et heure" erreur={e.date}>
          <input id={`date-${propositionId}`} name="date" type="datetime-local" defaultValue={v("date", demainA10h())} className="champ" {...ariaChamp(`date-${propositionId}`, e.date)} />
        </Champ>
        <Champ id={`lieu-${propositionId}`} label="Lieu" erreur={e.lieu}>
          <input id={`lieu-${propositionId}`} name="lieu" defaultValue={v("lieu", lieuParDefaut)} className="champ" {...ariaChamp(`lieu-${propositionId}`, e.lieu)} />
        </Champ>
        <Champ id={`modalite-${propositionId}`} label="Modalité">
          <select id={`modalite-${propositionId}`} name="modalite" defaultValue={v("modalite", "Sur place")} className="champ">
            <option>Sur place</option>
            <option>Essai en cuisine</option>
            <option>Visioconférence</option>
            <option>Téléphone</option>
          </select>
        </Champ>
        <Bouton type="submit" taille="sm" className="w-full" disabled={enCours}>{enCours ? "Envoi…" : "Confirmer la demande d'entretien"}</Bouton>
      </form>
    </details>
  );
}

export function Ecarter({ propositionId }: { propositionId: string }) {
  const [etat, action, enCours] = useActionState<EtatForm, FormData>(ecarterCandidat.bind(null, propositionId), {});
  if (etat.ok) return <Alerte ton="info">{etat.ok}</Alerte>;
  return (
    <details className="group flex-1">
      <summary className={cx(resume, "border border-erreur bg-surface text-erreur hover:bg-erreur-50")}>
        <UserX className="size-4" aria-hidden /> Écarter
      </summary>
      <form action={action} className="mt-3 space-y-3 rounded-[10px] bg-fond p-3 ring-1 ring-bordure">
        <Champ id={`motif-${propositionId}`} label="Motif (aide l'agence à mieux cibler)" optionnel>
          <textarea id={`motif-${propositionId}`} name="motif" rows={2} maxLength={300} className="champ" />
        </Champ>
        <Bouton type="submit" variante="danger" taille="sm" className="w-full" disabled={enCours}>Écarter ce candidat</Bouton>
      </form>
    </details>
  );
}

export function RetourEntretien({ propositionId }: { propositionId: string }) {
  const [etat, action, enCours] = useActionState<EtatForm, FormData>(retourEntretien.bind(null, propositionId), {});
  const e = etat.erreurs ?? {};
  if (etat.ok) return <Alerte ton="succes">{etat.ok}</Alerte>;
  return (
    <details className="group flex-1">
      <summary className={cx(resume, "border border-primaire/80 bg-surface text-primaire hover:bg-primaire-50")}>
        <MessageSquareText className="size-4" aria-hidden /> Donner mon retour d&apos;entretien
      </summary>
      <form key={etat.n} action={action} className="mt-3 space-y-3 rounded-[10px] bg-fond p-3 ring-1 ring-bordure" noValidate>
        <fieldset>
          <legend className="etiquette">Résultat</legend>
          <div className="flex flex-wrap gap-2">
            {[["FAVORABLE", "Favorable"], ["DEFAVORABLE", "Défavorable"], ["ABSENT", "Candidat absent"]].map(([val, l]) => (
              <label key={val} className="flex items-center gap-2 rounded-[8px] border border-bordure bg-surface px-3 py-2 text-sm has-[:checked]:border-primaire">
                <input type="radio" name="resultat" value={val} className="accent-primaire" /> {l}
              </label>
            ))}
          </div>
          {e.resultat && <p className="mt-1 text-sm text-erreur">{e.resultat}</p>}
        </fieldset>
        <Champ id={`com-${propositionId}`} label="Commentaire" optionnel>
          <textarea id={`com-${propositionId}`} name="commentaire" rows={2} maxLength={500} className="champ" />
        </Champ>
        <Bouton type="submit" taille="sm" className="w-full" disabled={enCours}>Envoyer</Bouton>
      </form>
    </details>
  );
}
