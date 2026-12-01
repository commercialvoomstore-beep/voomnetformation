import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, Eye, EyeOff, History, KeyRound, Phone, Send, StickyNote, UserMinus, UserPlus, Zap } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORDRE_PIPELINE } from "@/lib/pipeline";
import { CONTRAT, RESULTAT_ENTRETIEN, STATUT_CANDIDATURE, STATUT_PIPELINE, STATUT_PLACEMENT, STATUT_PROPOSITION, STATUT_VERIFICATION, TYPE_ETABLISSEMENT } from "@/lib/labels";
import { depuis, formatDate, formatDateHeure, formatFCFA, formatSalaire, formatTelephone } from "@/lib/format";
import { Avatar, Badge, cx } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { FormulaireAction } from "@/components/admin/FormulaireAction";
import {
  accorderCoordonnees,
  ajouterCandidat,
  assignerConseiller,
  basculerPublication,
  changerStatut,
  confirmerPlacement,
  proposerAEmployeur,
  retirerProposition,
  traiterCandidature,
} from "../../actions/demandes";
import { ajouterNote } from "../../actions/candidats";

export const metadata: Metadata = { title: "Demande" };

const LIBELLE_ENTITE: Record<string, string> = { DEMANDE: "Demande", PROPOSITION: "Candidat", PLACEMENT: "Placement" };
function libelleStatut(s: string) {
  return (STATUT_PIPELINE as Record<string, { label: string }>)[s]?.label
    ?? (STATUT_PROPOSITION as Record<string, { label: string }>)[s]?.label
    ?? (STATUT_PLACEMENT as Record<string, { label: string }>)[s]?.label
    ?? s;
}

export default async function FicheDemande({ params }: { params: Promise<{ id: string }> }) {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const { id } = await params;
  const d = await prisma.demandePersonnel.findUnique({
    where: { id },
    include: {
      metier: true,
      quartier: true,
      ville: true,
      conseiller: true,
      employeur: { include: { quartier: true } },
      propositions: {
        orderBy: { date: "asc" },
        include: {
          candidat: { select: { userId: true, prenom: true, nom: true, telephoneContact: true, statutVerification: true, pretentionSalariale: true, niveau: true, quartier: { select: { nom: true } } } },
          entretiens: { orderBy: { date: "desc" }, take: 1 },
          placement: { include: { factures: true } },
          accordePar: { select: { prenom: true } },
        },
      },
      candidatures: {
        where: { proposition: null, statut: { in: ["ENVOYEE", "EN_ETUDE"] } },
        orderBy: { createdAt: "asc" },
        include: { candidat: { select: { userId: true, prenom: true, nom: true, statutVerification: true, tauxCompletion: true } } },
      },
      notes: { orderBy: { createdAt: "desc" }, include: { conseiller: { select: { prenom: true, nom: true } } } },
    },
  });
  if (!d) notFound();

  const propIds = d.propositions.map((p) => p.id);
  const placementIds = d.propositions.flatMap((p) => (p.placement ? [p.placement.id] : []));
  const [historique, conseillers, suggestions] = await Promise.all([
    prisma.historiqueStatut.findMany({
      where: { OR: [{ demandeId: id }, { propositionId: { in: propIds } }, { placementId: { in: placementIds } }] },
      orderBy: { createdAt: "desc" },
      include: {
        auteur: { select: { role: true, conseiller: { select: { prenom: true, nom: true } }, employeur: { select: { nomEtablissement: true } } } },
        proposition: { select: { candidat: { select: { prenom: true, nom: true } } } },
      },
    }),
    prisma.conseiller.findMany({ where: { user: { statut: "ACTIF" } }, orderBy: { prenom: "asc" } }),
    // Candidats suggérés : même métier, pas déjà sur la demande, profils vérifiés d'abord
    prisma.candidat.findMany({
      where: { metiers: { some: { id: d.metierId } }, propositions: { none: { demandeId: id } }, user: { statut: "ACTIF" }, disponibilite: { not: "NON_DISPONIBLE" } },
      orderBy: [{ tauxCompletion: "desc" }],
      take: 40,
      select: { userId: true, prenom: true, nom: true, statutVerification: true, quartier: { select: { nom: true } } },
    }),
  ]);
  suggestions.sort((a, b) => Number(b.statutVerification === "VERIFIE") - Number(a.statutVerification === "VERIFIE"));
  const s = STATUT_PIPELINE[d.statut];
  const employeurValide = d.employeur.statutValidation === "VALIDE";
  const actives = d.propositions.filter((p) => !["RETIRE_PAR_AGENCE", "ECARTE_PAR_EMPLOYEUR", "DESISTEMENT_CANDIDAT"].includes(p.statut));
  const inactives = d.propositions.filter((p) => !actives.includes(p));

  return (
    <div className="space-y-5">
      <Link href="/admin/demandes" className="inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
        <ArrowLeft className="size-4" aria-hidden /> Demandes
      </Link>

      {/* En-tête */}
      <header className="carte grid gap-5 p-5 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm text-texte-doux">{d.reference} · créée {depuis(d.createdAt).toLowerCase()}</p>
          <h1 className="mt-0.5 flex flex-wrap items-center gap-2 text-2xl sm:text-3xl">
            {d.urgence === "URGENTE" && <Zap className="size-6 text-erreur" aria-label="Urgent" />}
            {d.intitule}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge ton={s.ton} className="px-2.5 py-1 text-sm">{s.label}</Badge>
            {d.publiee ? <Badge ton="succes" icone={Eye}>Publiée sur /offres</Badge> : <Badge icone={EyeOff}>Non publiée</Badge>}
            {!employeurValide && <Badge ton="erreur">Employeur non validé</Badge>}
          </div>
          <dl className="mt-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 xl:grid-cols-3">
            <div><dt className="inline text-texte-doux">Métier : </dt><dd className="inline">{d.metier.libelle}</dd></div>
            <div><dt className="inline text-texte-doux">Postes : </dt><dd className="inline">{d.nombrePostes}</dd></div>
            <div><dt className="inline text-texte-doux">Contrat : </dt><dd className="inline">{CONTRAT[d.contrat]}{d.dureeContrat ? ` (${d.dureeContrat})` : ""}</dd></div>
            <div><dt className="inline text-texte-doux">Lieu : </dt><dd className="inline">{[d.quartier?.nom, d.ville.nom].filter(Boolean).join(", ")}</dd></div>
            <div><dt className="inline text-texte-doux">Horaires : </dt><dd className="inline">{d.horaires ?? "—"}</dd></div>
            <div><dt className="inline text-texte-doux">Salaire : </dt><dd className="inline">{formatSalaire(d.salaireMin, d.salaireMax)}</dd></div>
            <div><dt className="inline text-texte-doux">Début : </dt><dd className="inline">{d.dateDebutSouhaitee ? formatDate(d.dateDebutSouhaitee) : "Dès que possible"}</dd></div>
            <div className="sm:col-span-2"><dt className="inline text-texte-doux">Avantages : </dt><dd className="inline">{d.avantages.join(", ") || "—"}</dd></div>
          </dl>
          {(d.description || d.profilRecherche) && (
            <div className="mt-3 space-y-1 text-sm text-texte-doux">
              {d.description && <p><strong className="text-texte">Missions :</strong> {d.description}</p>}
              {d.profilRecherche && <p><strong className="text-texte">Profil :</strong> {d.profilRecherche}</p>}
            </div>
          )}
        </div>
        <div className="space-y-3 rounded-[12px] bg-fond p-4 text-sm ring-1 ring-bordure lg:w-80">
          <p className="font-semibold">{d.employeur.nomEtablissement}</p>
          <p className="text-texte-doux">{TYPE_ETABLISSEMENT[d.employeur.type]} · {d.employeur.quartier?.nom ?? "—"}</p>
          <p>{d.employeur.contactNom}{d.employeur.contactFonction ? `, ${d.employeur.contactFonction}` : ""}</p>
          <a href={`tel:${d.employeur.contactTelephone}`} className="inline-flex items-center gap-1.5 font-medium hover:underline"><Phone className="size-4" aria-hidden />{formatTelephone(d.employeur.contactTelephone)}</a>
          <p className="text-texte-doux">Commission : {Number(d.employeur.tauxCommission ?? 50)} % du salaire</p>
          <form action={assignerConseiller.bind(null, d.id)} className="flex gap-2 border-t border-bordure pt-3">
            <label htmlFor="conseillerId" className="sr-only">Conseiller</label>
            <select id="conseillerId" name="conseillerId" defaultValue={d.conseillerId ?? ""} className="champ py-2">
              <option value="" disabled>Assigner un conseiller…</option>
              {conseillers.map((c) => <option key={c.userId} value={c.userId}>{c.prenom} {c.nom}{c.userId === u.id ? " (moi)" : ""}</option>)}
            </select>
            <BoutonEnvoi variante="contour" className="h-auto px-3 text-sm" enCours="…">OK</BoutonEnvoi>
          </form>
        </div>
      </header>

      <div className="grid gap-5 2xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {/* Pipeline */}
          <section className="carte p-5">
            <h2 className="mb-3 text-base">Étape du pipeline</h2>
            <ol className="mb-4 flex flex-wrap gap-1.5" aria-label="Avancement">
              {ORDRE_PIPELINE.map((e, i) => (
                <li key={e} className={cx("rounded-full px-2.5 py-1 text-xs font-semibold", i <= ORDRE_PIPELINE.indexOf(d.statut) ? "bg-primaire text-white" : "bg-fond text-texte-doux ring-1 ring-bordure")}>
                  {STATUT_PIPELINE[e].label}
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              <FormulaireAction
                action={changerStatut.bind(null, d.id)}
                libelle="Changer le statut"
                colonnes={2}
                className="flex-1"
                champs={[
                  { name: "statut", label: "Nouveau statut", type: "select", defaut: d.statut, options: ORDRE_PIPELINE.map((e) => ({ value: e, label: STATUT_PIPELINE[e].label })) },
                  { name: "commentaire", label: "Commentaire interne", optionnel: true },
                ]}
              />
              <form action={basculerPublication.bind(null, d.id)} className="md:pt-7">
                <BoutonEnvoi variante={d.publiee ? "contour" : "accent"} className="text-sm" enCours="…">
                  {d.publiee ? <><EyeOff className="size-4" aria-hidden /> Retirer de /offres</> : <><Eye className="size-4" aria-hidden /> Publier sur /offres</>}
                </BoutonEnvoi>
              </form>
            </div>
          </section>

          {/* Propositions */}
          <section className="carte p-5">
            <h2 className="mb-1 text-base">Candidats sur cette demande ({actives.length})</h2>
            <p className="mb-4 text-sm text-texte-doux">
              Présélectionné → <strong>Proposer</strong> (visible par l&apos;employeur, coordonnées masquées) → <strong>Accorder</strong> (coordonnées visibles pour cette demande uniquement) → <strong>Confirmer le placement</strong>.
            </p>
            {actives.length ? (
              <ul className="space-y-3">
                {actives.map((p) => {
                  const sp = STATUT_PROPOSITION[p.statut];
                  const verif = STATUT_VERIFICATION[p.candidat.statutVerification];
                  const ent = p.entretiens[0];
                  return (
                    <li key={p.id} className="rounded-[12px] p-4 ring-1 ring-bordure">
                      <div className="flex flex-wrap items-start gap-3">
                        <Avatar prenom={p.candidat.prenom} nom={p.candidat.nom} taille="sm" />
                        <div className="min-w-0 flex-1">
                          <Link href={`/admin/candidats/${p.candidat.userId}`} className="font-semibold hover:underline">{p.candidat.prenom} {p.candidat.nom}</Link>
                          <p className="text-sm text-texte-doux">
                            {p.candidat.quartier?.nom ?? "—"} · {formatTelephone(p.candidat.telephoneContact)}
                            {p.candidat.pretentionSalariale ? ` · souhaite ${formatFCFA(p.candidat.pretentionSalariale)}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge ton={verif.ton}>{verif.label}</Badge>
                          <Badge ton={sp.ton}>{sp.label}</Badge>
                          {p.accordeAt && <Badge ton="succes" icone={KeyRound}>Accordé {p.accordePar ? `par ${p.accordePar.prenom}` : ""}</Badge>}
                        </div>
                      </div>
                      {ent && (
                        <p className="mt-2 flex items-center gap-2 text-sm text-texte-doux">
                          <CalendarClock className="size-4" aria-hidden />Entretien {formatDateHeure(ent.date)} · {ent.lieu}{ent.modalite ? ` · ${ent.modalite}` : ""} · {RESULTAT_ENTRETIEN[ent.resultat].label}
                          {ent.commentaire ? ` · « ${ent.commentaire} »` : ""}
                        </p>
                      )}
                      {p.placement && (
                        <p className="mt-2 rounded-[8px] bg-succes-50 p-2.5 text-sm text-succes">
                          Placé(e) : début le {formatDate(p.placement.dateDebut)}, {formatFCFA(p.placement.salaireConvenu)}/mois · {STATUT_PLACEMENT[p.placement.statut].label}
                          {p.placement.factures[0] && ` · facture ${p.placement.factures[0].numero} (${formatFCFA(p.placement.factures[0].montant)})`}
                        </p>
                      )}
                      {!p.placement && (
                        <div className="mt-3 flex flex-wrap items-start gap-2">
                          {p.statut === "PRESELECTIONNE" && employeurValide && (
                            <form action={proposerAEmployeur.bind(null, p.id)}>
                              <BoutonEnvoi variante="primaire" className="h-9 px-3 text-sm"><Send className="size-4" aria-hidden />Proposer à l&apos;employeur</BoutonEnvoi>
                            </form>
                          )}
                          {p.statut !== "PRESELECTIONNE" && !p.accordeAt && (
                            <form action={accorderCoordonnees.bind(null, p.id)}>
                              <BoutonEnvoi variante="accent" className="h-9 px-3 text-sm"><KeyRound className="size-4" aria-hidden />Accorder les coordonnées</BoutonEnvoi>
                            </form>
                          )}
                          {p.accordeAt && p.statut !== "RETENU" && (
                            <FormulaireAction
                              action={confirmerPlacement.bind(null, p.id)}
                              replie="Confirmer le placement…"
                              libelle="Confirmer le placement"
                              variante="accent"
                              colonnes={3}
                              champs={[
                                { name: "dateDebut", label: "Date de début", type: "date", defaut: (d.dateDebutSouhaitee ?? new Date()).toISOString().slice(0, 10) },
                                { name: "salaireConvenu", label: "Salaire convenu (FCFA/mois)", defaut: String(d.salaireMax ?? d.salaireMin ?? "") },
                                { name: "dureeEssai", label: "Période d'essai", type: "select", defaut: "1", options: [0, 1, 2, 3].map((m) => ({ value: String(m), label: m ? `${m} mois` : "Aucune" })) },
                              ]}
                            />
                          )}
                          <form action={retirerProposition.bind(null, p.id)}>
                            <BoutonEnvoi variante="fantome" className="h-9 px-3 text-sm text-erreur" enCours="…"><UserMinus className="size-4" aria-hidden />Retirer</BoutonEnvoi>
                          </form>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-texte-doux">Aucun candidat pour le moment.</p>
            )}
            {inactives.length > 0 && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer text-texte-doux">{inactives.length} candidat{inactives.length > 1 ? "s" : ""} écarté{inactives.length > 1 ? "s" : ""} ou retiré{inactives.length > 1 ? "s" : ""}</summary>
                <ul className="mt-2 space-y-1">
                  {inactives.map((p) => (
                    <li key={p.id}>
                      <Link href={`/admin/candidats/${p.candidat.userId}`} className="lien">{p.candidat.prenom} {p.candidat.nom}</Link> · {STATUT_PROPOSITION[p.statut].label}
                      {p.motifEcart ? ` · « ${p.motifEcart} »` : ""}
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div className="mt-5 border-t border-bordure pt-4">
              <FormulaireAction
                action={ajouterCandidat.bind(null, d.id)}
                replie="+ Ajouter un candidat"
                libelle="Présélectionner"
                champs={[
                  {
                    name: "candidatId",
                    label: `Candidats « ${d.metier.libelle} » disponibles`,
                    type: "select",
                    options: [{ value: "", label: "Choisir…" }, ...suggestions.map((c) => ({ value: c.userId, label: `${c.statutVerification === "VERIFIE" ? "✓ " : ""}${c.prenom} ${c.nom} · ${c.quartier?.nom ?? "—"}` }))],
                    aide: "✓ = profil vérifié. Le candidat reste invisible pour l'employeur tant que vous ne le proposez pas.",
                  },
                ]}
              />
            </div>
          </section>

          {d.candidatures.length > 0 && (
            <section className="carte p-5">
              <h2 className="mb-3 text-base">Candidatures spontanées à traiter ({d.candidatures.length})</h2>
              <ul className="divide-y divide-bordure">
                {d.candidatures.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/candidats/${c.candidat.userId}`} className="font-semibold hover:underline">{c.candidat.prenom} {c.candidat.nom}</Link>
                      <p className="text-sm text-texte-doux">
                        {STATUT_VERIFICATION[c.candidat.statutVerification].label} · profil {c.candidat.tauxCompletion} % · {depuis(c.createdAt).toLowerCase()} · {STATUT_CANDIDATURE[c.statut].label}
                      </p>
                      {c.message && <p className="mt-1 text-sm">« {c.message} »</p>}
                    </div>
                    <form action={traiterCandidature.bind(null, c.id, "PRESELECTIONNER")}>
                      <BoutonEnvoi variante="primaire" className="h-9 px-3 text-sm"><UserPlus className="size-4" aria-hidden />Présélectionner</BoutonEnvoi>
                    </form>
                    <form action={traiterCandidature.bind(null, c.id, "NON_RETENUE")}>
                      <BoutonEnvoi variante="fantome" className="h-9 px-3 text-sm text-erreur" enCours="…">Non retenue</BoutonEnvoi>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <section className="carte p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base"><StickyNote className="size-5 text-primaire" aria-hidden />Notes internes</h2>
            <FormulaireAction action={ajouterNote.bind(null, { demandeId: d.id })} libelle="Ajouter la note" champs={[{ name: "contenu", label: "Nouvelle note", type: "textarea" }]} />
            <ul className="mt-4 space-y-3">
              {d.notes.map((n) => (
                <li key={n.id} className="rounded-[10px] bg-ambre-50/60 p-3 text-sm ring-1 ring-ambre/15">
                  <p className="whitespace-pre-line">{n.contenu}</p>
                  <p className="mt-1 text-xs text-texte-doux">{n.conseiller.prenom} {n.conseiller.nom} · {depuis(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="carte p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base"><History className="size-5 text-primaire" aria-hidden />Historique</h2>
            <ol className="space-y-3 border-l-2 border-bordure pl-4 text-sm">
              {historique.map((h) => {
                const auteur = h.auteur.conseiller ? `${h.auteur.conseiller.prenom} ${h.auteur.conseiller.nom}` : h.auteur.employeur ? h.auteur.employeur.nomEtablissement : "—";
                return (
                  <li key={h.id} className="relative">
                    <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-primaire ring-4 ring-surface" aria-hidden />
                    <p>
                      <span className="text-texte-doux">{LIBELLE_ENTITE[h.entite]}{h.proposition ? ` ${h.proposition.candidat.prenom} ${h.proposition.candidat.nom}` : ""} : </span>
                      {h.ancienStatut && h.ancienStatut !== h.nouveauStatut ? `${libelleStatut(h.ancienStatut)} → ` : ""}
                      <strong>{libelleStatut(h.nouveauStatut)}</strong>
                    </p>
                    {h.commentaire && <p className="text-texte-doux">« {h.commentaire} »</p>}
                    <p className="text-xs text-texte-doux">{formatDateHeure(h.createdAt)} · {auteur}</p>
                  </li>
                );
              })}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
