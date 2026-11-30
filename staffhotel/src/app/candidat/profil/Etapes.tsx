"use client";

import { useActionState, useState } from "react";
import { Lock, Plus } from "lucide-react";
import {
  ajouterExperience,
  ajouterFormation,
  deposerDocument,
  enregistrerCompetences,
  enregistrerIdentite,
  enregistrerMetier,
  type EtatEtape,
} from "./actions";
import { Alerte, Bouton, cx } from "@/components/ui";
import { Champ, ariaChamp } from "@/components/ui/Champ";

type Option = { id: string; libelle: string };
type GroupeVille = { ville: string; quartiers: { id: string; nom: string }[] };

const LANGUES = ["Français", "Anglais", "Dioula", "Baoulé", "Bété", "Sénoufo", "Agni", "Espagnol", "Allemand", "Arabe"];
const COMPETENCES = [
  "Accueil client",
  "Travail en équipe",
  "Hygiène HACCP",
  "Service à l'assiette",
  "Service au plateau",
  "Room service",
  "Encaissement",
  "Mise en place",
  "Cuisine ivoirienne",
  "Cuisine internationale",
  "Pâtisserie",
  "Cocktails",
  "Logiciel hôtelier",
  "Gestion des stocks",
  "Lingerie / repassage",
  "Gestion des réclamations",
];

function PiedEtape({ enCours, libelle = "Enregistrer et continuer", postuler }: { enCours: boolean; libelle?: string; postuler?: string }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-bordure pt-5 sm:flex-row sm:items-center sm:justify-end">
      {postuler && <input type="hidden" name="postuler" value={postuler} />}
      <Bouton type="submit" variante="accent" disabled={enCours}>{enCours ? "Enregistrement…" : libelle}</Bouton>
    </div>
  );
}

function Erreur({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={`${id}-erreur`} className="mt-1 text-sm text-erreur">{msg}</p> : null;
}

const caseClasses = "flex cursor-pointer items-center gap-2.5 rounded-[8px] border border-bordure bg-surface px-3 py-2.5 text-[15px] has-[:checked]:border-primaire has-[:checked]:bg-primaire-50";

// ── 1. Identité ────────────────────────────────────────────
export function EtapeIdentite({
  valeurs,
  villes,
  postuler,
}: {
  valeurs: { prenom: string; nom: string; sexe: string; dateNaissance: string; telephoneContact: string; whatsapp: string; quartierId: string; aPhoto: boolean };
  villes: GroupeVille[];
  postuler?: string;
}) {
  const [etat, action, enCours] = useActionState<EtatEtape, FormData>(enregistrerIdentite, {});
  const e = etat.erreurs ?? {};
  const { val } = useSaisie(etat);
  return (
    <form key={etat.n} action={action} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="prenom" label="Prénom" erreur={e.prenom}>
          <input id="prenom" name="prenom" defaultValue={val("prenom", valeurs.prenom)} className="champ" autoComplete="given-name" {...ariaChamp("prenom", e.prenom)} />
        </Champ>
        <Champ id="nom" label="Nom" erreur={e.nom}>
          <input id="nom" name="nom" defaultValue={val("nom", valeurs.nom)} className="champ" autoComplete="family-name" {...ariaChamp("nom", e.nom)} />
        </Champ>
        <Champ id="sexe" label="Sexe" optionnel>
          <select id="sexe" name="sexe" defaultValue={val("sexe", valeurs.sexe)} className="champ">
            <option value="">Non précisé</option>
            <option value="F">Femme</option>
            <option value="M">Homme</option>
          </select>
        </Champ>
        <Champ id="dateNaissance" label="Date de naissance" erreur={e.dateNaissance}>
          <input id="dateNaissance" name="dateNaissance" type="date" defaultValue={val("dateNaissance", valeurs.dateNaissance)} className="champ" autoComplete="bday" {...ariaChamp("dateNaissance", e.dateNaissance)} />
        </Champ>
        <Champ id="telephoneContact" label="Téléphone" erreur={e.telephoneContact}>
          <input id="telephoneContact" name="telephoneContact" type="tel" defaultValue={val("telephoneContact", valeurs.telephoneContact)} className="champ" autoComplete="tel" {...ariaChamp("telephoneContact", e.telephoneContact)} />
        </Champ>
        <Champ id="whatsapp" label="WhatsApp" optionnel erreur={e.whatsapp} aide="Laissez vide si c'est le même numéro.">
          <input id="whatsapp" name="whatsapp" type="tel" defaultValue={val("whatsapp", valeurs.whatsapp === valeurs.telephoneContact ? "" : valeurs.whatsapp)} className="champ" {...ariaChamp("whatsapp", e.whatsapp)} />
        </Champ>
        <Champ id="quartierId" label="Quartier de résidence" erreur={e.quartierId}>
          <select id="quartierId" name="quartierId" defaultValue={val("quartierId", valeurs.quartierId)} className="champ" {...ariaChamp("quartierId", e.quartierId)}>
            <option value="" disabled>Choisir…</option>
            {villes.map((v) => (
              <optgroup key={v.ville} label={v.ville}>
                {v.quartiers.map((q) => <option key={q.id} value={q.id}>{q.nom}</option>)}
              </optgroup>
            ))}
          </select>
        </Champ>
        <Champ id="photo" label={valeurs.aPhoto ? "Remplacer la photo" : "Photo de profil"} optionnel erreur={e.photo} aide="JPG, PNG ou WebP, 5 Mo max.">
          <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="champ file:mr-3 file:rounded file:border-0 file:bg-primaire-50 file:px-2 file:py-1 file:text-sm file:font-medium" {...ariaChamp("photo", e.photo)} />
        </Champ>
      </div>
      <p className="flex items-start gap-2 rounded-[8px] bg-fond p-3 text-sm text-texte-doux ring-1 ring-bordure">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
        Vos coordonnées ne sont jamais affichées aux employeurs sans l&apos;accord de votre conseiller.
      </p>
      <PiedEtape enCours={enCours} postuler={postuler} />
    </form>
  );
}

// ── 2. Métier recherché ────────────────────────────────────
export function EtapeMetier({
  valeurs,
  metiers,
  postuler,
}: {
  valeurs: { metiers: string[]; niveau: string; disponibilite: string; typesContrat: string[]; pretentionSalariale: string; presentation: string };
  metiers: Option[];
  postuler?: string;
}) {
  const [etat, action, enCours] = useActionState<EtatEtape, FormData>(enregistrerMetier, {});
  const e = etat.erreurs ?? {};
  const { val, vals } = useSaisie(etat);
  return (
    <form key={etat.n} action={action} className="space-y-6" noValidate>
      <fieldset aria-describedby={e.metiers ? "metiers-erreur" : undefined}>
        <legend className="etiquette">Métiers recherchés <span className="font-normal text-texte-doux">(3 maximum)</span></legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {metiers.map((m) => (
            <label key={m.id} className={caseClasses}>
              <input type="checkbox" name="metiers" value={m.id} defaultChecked={vals("metiers", valeurs.metiers).includes(m.id)} className="size-4 accent-primaire" />
              {m.libelle}
            </label>
          ))}
        </div>
        <Erreur id="metiers" msg={e.metiers} />
      </fieldset>

      <fieldset>
        <legend className="etiquette">Expérience dans le métier</legend>
        <div className="grid gap-2 sm:grid-cols-4">
          {[["DEBUTANT", "Débutant", "moins d'1 an"], ["JUNIOR", "Junior", "1 à 3 ans"], ["CONFIRME", "Confirmé", "3 à 7 ans"], ["EXPERT", "Expert", "plus de 7 ans"]].map(([v, l, d]) => (
            <label key={v} className={cx(caseClasses, "flex-col items-start gap-0")}>
              <span className="flex items-center gap-2.5">
                <input type="radio" name="niveau" value={v} defaultChecked={val("niveau", valeurs.niveau) === v} className="size-4 accent-primaire" />
                <span className="font-medium">{l}</span>
              </span>
              <span className="pl-6.5 text-xs text-texte-doux">{d}</span>
            </label>
          ))}
        </div>
        <Erreur id="niveau" msg={e.niveau} />
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="disponibilite" label="Disponibilité">
          <select id="disponibilite" name="disponibilite" defaultValue={val("disponibilite", valeurs.disponibilite)} className="champ">
            <option value="IMMEDIATE">Disponible immédiatement</option>
            <option value="SOUS_15_JOURS">Sous 15 jours</option>
            <option value="SOUS_1_MOIS">Sous 1 mois</option>
            <option value="EN_POSTE">En poste, à l&apos;écoute</option>
            <option value="NON_DISPONIBLE">Non disponible</option>
          </select>
        </Champ>
        <Champ
          id="pretentionSalariale"
          label="Salaire mensuel souhaité (FCFA)"
          optionnel
          erreur={e.pretentionSalariale}
          aide="Visible uniquement par l'agence, jamais par les employeurs."
        >
          <input id="pretentionSalariale" name="pretentionSalariale" inputMode="numeric" defaultValue={val("pretentionSalariale", valeurs.pretentionSalariale)} placeholder="150 000" className="champ" {...ariaChamp("pretentionSalariale", e.pretentionSalariale)} />
        </Champ>
      </div>

      <fieldset>
        <legend className="etiquette">Types de contrat acceptés</legend>
        <div className="flex flex-wrap gap-2">
          {[["CDI", "CDI"], ["CDD", "CDD"], ["EXTRA", "Extra (missions ponctuelles)"], ["STAGE", "Stage"]].map(([v, l]) => (
            <label key={v} className={caseClasses}>
              <input type="checkbox" name="typesContrat" value={v} defaultChecked={vals("typesContrat", valeurs.typesContrat).includes(v)} className="size-4 accent-primaire" />
              {l}
            </label>
          ))}
        </div>
        <Erreur id="typesContrat" msg={e.typesContrat} />
      </fieldset>

      <Champ id="presentation" label="Présentez-vous en quelques lignes" optionnel erreur={e.presentation}>
        <textarea id="presentation" name="presentation" rows={4} maxLength={600} defaultValue={val("presentation", valeurs.presentation)} className="champ" placeholder="Vos points forts, ce que vous recherchez…" />
      </Champ>
      <PiedEtape enCours={enCours} postuler={postuler} />
    </form>
  );
}

/** Valeurs à afficher : la saisie renvoyée après une erreur, sinon les valeurs enregistrées. */
function useSaisie(etat: EtatEtape) {
  const v = etat.valeurs;
  return {
    val: (k: string, d = "") => (v ? String([v[k]].flat()[0] ?? "") : d),
    vals: (k: string, d: string[] = []) => (v ? ([v[k]].flat().filter(Boolean) as string[]) : d),
    coche: (k: string, d: boolean) => (v ? v[k] === "on" : d),
  };
}

// ── 3. Ajout d'expérience ──────────────────────────────────
export function FormExperience({ metiers }: { metiers: Option[] }) {
  const [etat, action, enCours] = useActionState<EtatEtape, FormData>(ajouterExperience, {});
  const [actuel, setActuel] = useState(etat.valeurs?.actuel === "on");
  const e = etat.erreurs ?? {};
  const { val } = useSaisie(etat);
  return (
    <form key={etat.n} action={action} className="space-y-4" noValidate>
      {etat.ok && <Alerte ton="succes">{etat.ok}</Alerte>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="poste" label="Poste occupé" erreur={e.poste}>
          <input id="poste" name="poste" defaultValue={val("poste")} className="champ" placeholder="Serveur, commis…" {...ariaChamp("poste", e.poste)} />
        </Champ>
        <Champ id="metierId" label="Métier correspondant" optionnel>
          <select id="metierId" name="metierId" defaultValue={val("metierId")} className="champ">
            <option value="">—</option>
            {metiers.map((m) => <option key={m.id} value={m.id}>{m.libelle}</option>)}
          </select>
        </Champ>
        <Champ id="etablissement" label="Établissement" erreur={e.etablissement}>
          <input id="etablissement" name="etablissement" defaultValue={val("etablissement")} className="champ" {...ariaChamp("etablissement", e.etablissement)} />
        </Champ>
        <Champ id="ville" label="Ville" optionnel>
          <input id="ville" name="ville" className="champ" defaultValue={val("ville", "Abidjan")} />
        </Champ>
        <Champ id="dateDebut" label="Début" erreur={e.dateDebut}>
          <input id="dateDebut" name="dateDebut" defaultValue={val("dateDebut")} type="month" className="champ" {...ariaChamp("dateDebut", e.dateDebut)} />
        </Champ>
        <Champ id="dateFin" label="Fin" erreur={e.dateFin}>
          <input id="dateFin" name="dateFin" defaultValue={val("dateFin")} type="month" disabled={actuel} className="champ" {...ariaChamp("dateFin", e.dateFin)} />
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" name="actuel" checked={actuel} onChange={(ev) => setActuel(ev.target.checked)} className="size-4 accent-primaire" />
            C&apos;est mon poste actuel
          </label>
        </Champ>
      </div>
      <Champ id="description" label="Missions" optionnel>
        <textarea id="description" name="description" defaultValue={val("description")} rows={2} maxLength={500} className="champ" />
      </Champ>
      <fieldset className="rounded-[10px] bg-fond p-4 ring-1 ring-bordure">
        <legend className="px-1 text-sm font-semibold">Référence <span className="font-normal text-texte-doux">(facultatif : accélère la vérification)</span></legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="referenceNom" label="Nom et fonction">
            <input id="referenceNom" name="referenceNom" defaultValue={val("referenceNom")} className="champ" placeholder="M. Konan, chef de rang" />
          </Champ>
          <Champ id="referenceTelephone" label="Téléphone">
            <input id="referenceTelephone" name="referenceTelephone" defaultValue={val("referenceTelephone")} type="tel" className="champ" />
          </Champ>
        </div>
      </fieldset>
      <Bouton type="submit" variante="contour" disabled={enCours}><Plus className="size-4" aria-hidden />{enCours ? "Ajout…" : "Ajouter cette expérience"}</Bouton>
    </form>
  );
}

// ── 4. Ajout de formation ──────────────────────────────────
export function FormFormation() {
  const [etat, action, enCours] = useActionState<EtatEtape, FormData>(ajouterFormation, {});
  const e = etat.erreurs ?? {};
  const { val, coche } = useSaisie(etat);
  return (
    <form key={etat.n} action={action} className="space-y-4" noValidate>
      {etat.ok && <Alerte ton="succes">{etat.ok}</Alerte>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="intitule" label="Diplôme ou formation" erreur={e.intitule}>
          <input id="intitule" name="intitule" defaultValue={val("intitule")} className="champ" placeholder="CAP Cuisine, BT Hôtellerie…" {...ariaChamp("intitule", e.intitule)} />
        </Champ>
        <Champ id="etablissementF" label="Établissement" erreur={e.etablissement}>
          <input id="etablissementF" name="etablissement" defaultValue={val("etablissement")} className="champ" {...ariaChamp("etablissementF", e.etablissement)} />
        </Champ>
        <Champ id="annee" label="Année" optionnel erreur={e.annee}>
          <input id="annee" name="annee" defaultValue={val("annee")} inputMode="numeric" maxLength={4} className="champ" {...ariaChamp("annee", e.annee)} />
        </Champ>
        <label className="flex items-center gap-2 self-end pb-3 text-sm">
          <input type="checkbox" name="diplomeObtenu" defaultChecked={coche("diplomeObtenu", true)} className="size-4 accent-primaire" /> Diplôme obtenu
        </label>
      </div>
      <Bouton type="submit" variante="contour" disabled={enCours}><Plus className="size-4" aria-hidden />{enCours ? "Ajout…" : "Ajouter cette formation"}</Bouton>
    </form>
  );
}

// ── 5. Compétences et langues ──────────────────────────────
export function EtapeCompetences({ valeurs, postuler }: { valeurs: { langues: string[]; competences: string[] }; postuler?: string }) {
  const [etat, action, enCours] = useActionState<EtatEtape, FormData>(enregistrerCompetences, {});
  const e = etat.erreurs ?? {};
  const { val, vals } = useSaisie(etat);
  const autresL = valeurs.langues.filter((l) => !LANGUES.includes(l)).join(", ");
  const autresC = valeurs.competences.filter((c) => !COMPETENCES.includes(c)).join(", ");
  return (
    <form key={etat.n} action={action} className="space-y-6" noValidate>
      <fieldset>
        <legend className="etiquette">Langues parlées</legend>
        <div className="flex flex-wrap gap-2">
          {LANGUES.map((l) => (
            <label key={l} className={caseClasses}>
              <input type="checkbox" name="langues" value={l} defaultChecked={vals("langues", valeurs.langues).includes(l)} className="size-4 accent-primaire" />{l}
            </label>
          ))}
        </div>
        <input name="autresLangues" defaultValue={val("autresLangues", autresL)} className="champ mt-3" placeholder="Autres langues, séparées par des virgules" aria-label="Autres langues" />
        <Erreur id="langues" msg={e.langues} />
      </fieldset>
      <fieldset>
        <legend className="etiquette">Compétences</legend>
        <div className="flex flex-wrap gap-2">
          {COMPETENCES.map((c) => (
            <label key={c} className={caseClasses}>
              <input type="checkbox" name="competences" value={c} defaultChecked={vals("competences", valeurs.competences).includes(c)} className="size-4 accent-primaire" />{c}
            </label>
          ))}
        </div>
        <input name="autresCompetences" defaultValue={val("autresCompetences", autresC)} className="champ mt-3" placeholder="Autres compétences, séparées par des virgules" aria-label="Autres compétences" />
        <Erreur id="competences" msg={e.competences} />
      </fieldset>
      <PiedEtape enCours={enCours} postuler={postuler} />
    </form>
  );
}

// ── 6. Dépôt de document ───────────────────────────────────
export function FormDocument({ types }: { types: Option[] }) {
  const [etat, action, enCours] = useActionState<EtatEtape, FormData>(deposerDocument, {});
  const e = etat.erreurs ?? {};
  const { val } = useSaisie(etat);
  return (
    <form key={etat.n} action={action} className="space-y-4" noValidate>
      {etat.ok && <Alerte ton="succes">{etat.ok}</Alerte>}
      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <Champ id="type" label="Type de document" erreur={e.type}>
          <select id="type" name="type" defaultValue={val("type")} className="champ" {...ariaChamp("type", e.type)}>
            <option value="" disabled>Choisir…</option>
            {types.map((t) => <option key={t.id} value={t.id}>{t.libelle}</option>)}
          </select>
        </Champ>
        <Champ id="fichier" label="Fichier" erreur={e.fichier} aide="PDF, JPG, PNG ou WebP, 5 Mo max. Une photo nette du document suffit.">
          <input id="fichier" name="fichier" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="champ file:mr-3 file:rounded file:border-0 file:bg-primaire-50 file:px-2 file:py-1 file:text-sm file:font-medium" {...ariaChamp("fichier", e.fichier)} />
        </Champ>
      </div>
      <Bouton type="submit" variante="contour" disabled={enCours}><Plus className="size-4" aria-hidden />{enCours ? "Envoi…" : "Envoyer le document"}</Bouton>
    </form>
  );
}
