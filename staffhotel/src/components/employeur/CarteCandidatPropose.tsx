import { BadgeCheck, CalendarClock, Clock, Handshake, Lock, MapPin, Phone } from "lucide-react";
import type { PropositionEmployeur } from "@/lib/permissions";
import { DISPONIBILITE, NIVEAU, RESULTAT_ENTRETIEN, STATUT_PROPOSITION } from "@/lib/labels";
import { formatDateHeure, formatTelephone } from "@/lib/format";
import { Avatar, Badge } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { IconeWhatsApp } from "@/components/layout/WhatsApp";
import { souhaiterRecruter } from "@/app/employeur/actions";
import { Ecarter, PlanifierEntretien, RetourEntretien } from "./ActionsProposition";

const anneeMois = new Intl.DateTimeFormat("fr-FR", { year: "numeric", timeZone: "UTC" });

export function CarteCandidatPropose({ p, lieuParDefaut, compact = false }: { p: PropositionEmployeur; lieuParDefaut: string; compact?: boolean }) {
  const c = p.candidat;
  const verifie = c.statutVerification === "VERIFIE";
  const statut = STATUT_PROPOSITION[p.statut];
  const entretien = p.entretiens[0];
  const actif = !["ECARTE_PAR_EMPLOYEUR", "DESISTEMENT_CANDIDAT", "RETENU"].includes(p.statut);

  return (
    <article className="carte flex flex-col gap-4 p-4 sm:p-5">
      <header className="flex items-start gap-3">
        <Avatar prenom={c.prenom} nom={c.nomAffiche.split(" ")[1]} taille="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-lg">{c.nomAffiche}</h3>
            {verifie ? (
              <Badge ton="accent" icone={BadgeCheck}>Profil vérifié</Badge>
            ) : (
              <Badge ton="ambre" icone={Clock}>En cours de vérification</Badge>
            )}
          </div>
          <p className="text-texte-doux">{c.metiers.map((m) => m.libelle).join(" · ")}</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-sm text-texte-doux">
            <MapPin className="size-4" aria-hidden />
            {c.quartier?.nom ?? c.ville?.nom ?? "—"}
          </p>
        </div>
      </header>

      {!compact && (
        <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
          <div><dt className="text-texte-doux">Expérience</dt><dd className="font-medium">{c.niveau ? NIVEAU[c.niveau] : "—"}</dd></div>
          <div><dt className="text-texte-doux">Disponibilité</dt><dd className="font-medium">{DISPONIBILITE[c.disponibilite]}</dd></div>
          <div className="sm:col-span-2"><dt className="text-texte-doux">Langues</dt><dd className="font-medium">{c.langues.join(", ") || "—"}</dd></div>
          {c.experiences.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-texte-doux">Parcours</dt>
              <dd>
                <ul className="mt-0.5 space-y-0.5">
                  {c.experiences.map((x, i) => (
                    <li key={i}>
                      <span className="font-medium">{x.poste}</span> · {x.etablissement}{" "}
                      <span className="text-texte-doux">({anneeMois.format(x.dateDebut)}–{x.dateFin ? anneeMois.format(x.dateFin) : "auj."})</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {c.competences.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="sr-only">Compétences</dt>
              <dd className="flex flex-wrap gap-1.5">
                {c.competences.slice(0, 6).map((k) => <span key={k} className="rounded bg-fond px-2 py-0.5 text-xs ring-1 ring-bordure">{k}</span>)}
              </dd>
            </div>
          )}
        </dl>
      )}

      {/* Coordonnées : masquées tant que l'agence n'a pas donné son accord */}
      {p.coordonnees ? (
        <div className="rounded-[10px] bg-succes-50 p-3 text-sm">
          <p className="mb-1.5 font-semibold text-succes">Coordonnées transmises par l&apos;agence</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {p.coordonnees.telephone && (
              <a href={`tel:${p.coordonnees.telephone}`} className="inline-flex items-center gap-1.5 font-medium hover:underline">
                <Phone className="size-4" aria-hidden />{formatTelephone(p.coordonnees.telephone)}
              </a>
            )}
            {p.coordonnees.whatsapp && (
              <a href={`https://wa.me/${p.coordonnees.whatsapp.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium hover:underline">
                <IconeWhatsApp className="size-4 text-[#25D366]" />WhatsApp
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-3 rounded-[10px] bg-creme px-3 py-3 text-sm">
          <Lock className="size-5 shrink-0 text-texte-doux" aria-hidden />
          <span>Coordonnées visibles<br className="sm:hidden" /> après accord de l&apos;agence</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-texte-doux">Pour : <span className="font-medium text-texte">{p.demande.intitule}</span></span>
        <Badge ton={statut.ton}>{statut.label}</Badge>
      </div>

      {entretien && (
        <p className="flex items-start gap-2 rounded-[10px] bg-fond p-3 text-sm ring-1 ring-bordure">
          <CalendarClock className="mt-0.5 size-4 shrink-0 text-primaire" aria-hidden />
          <span>
            Entretien {formatDateHeure(entretien.date)} · {entretien.lieu}
            {entretien.resultat !== "EN_ATTENTE" && <> · <strong>{RESULTAT_ENTRETIEN[entretien.resultat].label}</strong></>}
          </span>
        </p>
      )}
      {p.statut === "ECARTE_PAR_EMPLOYEUR" && p.motifEcart && <p className="text-sm text-texte-doux">Motif : {p.motifEcart}</p>}

      {actif && (
        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-start">
          {(p.statut === "PROPOSE" || p.statut === "ACCORDE") && (
            <>
              <PlanifierEntretien propositionId={p.id} lieuParDefaut={lieuParDefaut} />
              <Ecarter propositionId={p.id} />
            </>
          )}
          {p.statut === "ENTRETIEN_PLANIFIE" && (
            <>
              <RetourEntretien propositionId={p.id} />
              <Ecarter propositionId={p.id} />
            </>
          )}
          {p.statut === "ENTRETIEN_EFFECTUE" && (
            <>
              <form action={souhaiterRecruter.bind(null, p.id)} className="flex-1">
                <BoutonEnvoi variante="accent" className="w-full"><Handshake className="size-4" aria-hidden /> Je souhaite recruter</BoutonEnvoi>
              </form>
              <Ecarter propositionId={p.id} />
            </>
          )}
          {p.statut === "OFFRE_FAITE" && (
            <p className="text-sm text-texte-doux">Votre conseiller finalise le placement (date de début, salaire convenu).</p>
          )}
        </div>
      )}
    </article>
  );
}
