import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText, Lock, Mail, Phone, ShieldCheck, StickyNote } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEMANDES_EN_COURS } from "@/lib/pipeline";
import { DISPONIBILITE, NIVEAU, STATUT_DOCUMENT, STATUT_PROPOSITION, STATUT_VERIFICATION, STATUT_CANDIDATURE, TYPE_DOCUMENT, CONTRAT } from "@/lib/labels";
import { depuis, formatDate, formatFCFA, formatTelephone } from "@/lib/format";
import { completionDe, chargerProfil } from "@/lib/candidat";
import { Avatar, Badge, cx } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { IconeWhatsApp } from "@/components/layout/WhatsApp";
import { FormulaireAction } from "@/components/admin/FormulaireAction";
import { ajouterNote, basculerReference, controlerDocument, definirVerification } from "../../actions/candidats";
import { ajouterADemande } from "../../actions/demandes";

export const metadata: Metadata = { title: "Fiche candidat" };
const moisAnnee = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" });

function Bloc({ titre, icone: I, children, className }: { titre: string; icone?: typeof FileText; children: React.ReactNode; className?: string }) {
  return (
    <section className={cx("carte p-5", className)}>
      <h2 className="mb-3 flex items-center gap-2 text-base">{I && <I className="size-5 text-primaire" aria-hidden />}{titre}</h2>
      {children}
    </section>
  );
}

export default async function FicheCandidat({ params }: { params: Promise<{ id: string }> }) {
  await exigerRole("ADMIN", "CONSEILLER");
  const { id } = await params;
  const existe = await prisma.candidat.findUnique({ where: { userId: id }, select: { userId: true } });
  if (!existe) notFound();

  const [p, user, notes, propositions, candidatures, demandesOuvertes, verifiePar] = await Promise.all([
    chargerProfil(id),
    prisma.user.findUniqueOrThrow({ where: { id }, select: { email: true, telephone: true, createdAt: true, derniereConnexion: true, statut: true } }),
    prisma.noteInterne.findMany({ where: { candidatId: id }, orderBy: { createdAt: "desc" }, include: { conseiller: { select: { prenom: true, nom: true } } } }),
    prisma.proposition.findMany({ where: { candidatId: id }, orderBy: { date: "desc" }, include: { demande: { select: { id: true, intitule: true, reference: true, employeur: { select: { nomEtablissement: true } } } } } }),
    prisma.candidature.findMany({ where: { candidatId: id, proposition: null }, orderBy: { createdAt: "desc" }, include: { demande: { select: { id: true, intitule: true, employeur: { select: { nomEtablissement: true } } } } } }),
    prisma.demandePersonnel.findMany({
      where: { statut: { in: DEMANDES_EN_COURS }, employeur: { statutValidation: "VALIDE" }, propositions: { none: { candidatId: id } } },
      orderBy: [{ urgence: "desc" }, { createdAt: "desc" }],
      select: { id: true, intitule: true, reference: true, metierId: true, employeur: { select: { nomEtablissement: true } } },
    }),
    prisma.candidat.findUnique({ where: { userId: id }, select: { verifiePar: { select: { prenom: true, nom: true } } } }),
  ]);
  const completion = completionDe(p);
  const v = STATUT_VERIFICATION[p.statutVerification];
  const metiersIds = new Set(p.metiers.map((m) => m.id));
  // Les demandes correspondant aux métiers du candidat en premier
  demandesOuvertes.sort((a, b) => Number(metiersIds.has(b.metierId)) - Number(metiersIds.has(a.metierId)));

  return (
    <div className="space-y-5">
      <Link href="/admin/candidats" className="inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
        <ArrowLeft className="size-4" aria-hidden /> Candidats
      </Link>

      <header className="carte flex flex-col gap-5 p-5 md:flex-row md:items-center">
        <Avatar prenom={p.prenom} nom={p.nom} taille="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl">{p.prenom} {p.nom}</h1>
            <Badge ton={v.ton}>{v.label}</Badge>
            {user.statut === "SUSPENDU" && <Badge ton="erreur">Compte suspendu</Badge>}
          </div>
          <p className="text-texte-doux">{p.metiers.map((m) => m.libelle).join(" · ") || "Métier non renseigné"} · {p.quartier?.nom ?? "—"}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {p.telephoneContact && <a href={`tel:${p.telephoneContact}`} className="inline-flex items-center gap-1.5 hover:underline"><Phone className="size-4" aria-hidden />{formatTelephone(p.telephoneContact)}</a>}
            {p.whatsapp && <a href={`https://wa.me/${p.whatsapp.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline"><IconeWhatsApp className="size-4 text-[#25D366]" />WhatsApp</a>}
            {user.email && <a href={`mailto:${user.email}`} className="inline-flex items-center gap-1.5 hover:underline"><Mail className="size-4" aria-hidden />{user.email}</a>}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:w-80">
          <div><dt className="text-texte-doux">Profil complété</dt><dd className="font-semibold">{completion.taux} %</dd></div>
          <div><dt className="text-texte-doux">Expérience</dt><dd className="font-semibold">{p.niveau ? NIVEAU[p.niveau] : "—"}</dd></div>
          <div><dt className="text-texte-doux">Disponibilité</dt><dd className="font-semibold">{DISPONIBILITE[p.disponibilite]}</dd></div>
          <div>
            <dt className="flex items-center gap-1 text-texte-doux"><Lock className="size-3" aria-hidden />Prétentions</dt>
            <dd className="font-semibold">{p.pretentionSalariale ? `${formatFCFA(p.pretentionSalariale)}/mois` : "—"}</dd>
          </div>
        </dl>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Bloc titre="Documents" icone={FileText}>
            {p.documents.length ? (
              <ul className="divide-y divide-bordure">
                {p.documents.map((d) => {
                  const s = STATUT_DOCUMENT[d.statutControle];
                  return (
                    <li key={d.id} className="py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{TYPE_DOCUMENT[d.type]}</p>
                          <p className="truncate text-sm text-texte-doux">{d.nomFichier} · déposé {depuis(d.createdAt).toLowerCase()}</p>
                          {d.motifRefus && <p className="text-sm text-erreur">Refusé : {d.motifRefus}</p>}
                        </div>
                        <Badge ton={s.ton}>{s.label}</Badge>
                        <a href={`/api/fichiers/${d.fichierUrl}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-primaire hover:bg-primaire-50">
                          Ouvrir <ExternalLink className="size-3.5" aria-hidden />
                        </a>
                      </div>
                      <div className="mt-2">
                        <FormulaireAction
                          action={controlerDocument.bind(null, d.id)}
                          replie={d.statutControle === "A_CONTROLER" ? "Contrôler ce document" : "Modifier le contrôle"}
                          libelle="Enregistrer le contrôle"
                          colonnes={2}
                          champs={[
                            { name: "decision", label: "Décision", type: "radio", options: [{ value: "VALIDE", label: "Valider" }, { value: "REFUSE", label: "Refuser" }], defaut: "VALIDE" },
                            { name: "motif", label: "Motif du refus", optionnel: true, placeholder: "Photo illisible, document expiré…" },
                          ]}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-texte-doux">Aucun document déposé.</p>
            )}
          </Bloc>

          <Bloc titre="Expériences et références">
            {p.experiences.length ? (
              <ul className="divide-y divide-bordure">
                {p.experiences.map((x) => (
                  <li key={x.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                    <div>
                      <p className="font-semibold">{x.poste} · {x.etablissement}</p>
                      <p className="text-sm text-texte-doux">{moisAnnee.format(x.dateDebut)} – {x.dateFin ? moisAnnee.format(x.dateFin) : "aujourd'hui"}{x.ville ? ` · ${x.ville}` : ""}</p>
                      {x.description && <p className="mt-1 text-sm">{x.description}</p>}
                      {x.referenceNom && (
                        <p className="mt-1 text-sm">
                          Référence : <strong>{x.referenceNom}</strong>
                          {x.referenceTelephone && <> · <a href={`tel:${x.referenceTelephone}`} className="lien">{formatTelephone(x.referenceTelephone)}</a></>}
                        </p>
                      )}
                    </div>
                    {x.referenceNom && (
                      <form action={basculerReference.bind(null, x.id)}>
                        <BoutonEnvoi variante={x.referenceVerifiee ? "contour" : "primaire"} className="h-9 px-3 text-sm" enCours="…">
                          {x.referenceVerifiee ? "✓ Référence vérifiée" : "Marquer la référence vérifiée"}
                        </BoutonEnvoi>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-texte-doux">Aucune expérience déclarée.</p>
            )}
          </Bloc>

          <Bloc titre="Profil">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-texte-doux">Langues</dt><dd>{p.langues.join(", ") || "—"}</dd></div>
              <div><dt className="text-texte-doux">Contrats acceptés</dt><dd>{p.typesContrat.map((t) => CONTRAT[t]).join(", ") || "—"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-texte-doux">Compétences</dt><dd>{p.competences.join(", ") || "—"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-texte-doux">Formations</dt><dd>{p.formations.map((f) => `${f.intitule} (${f.etablissement}${f.annee ? `, ${f.annee}` : ""})`).join(" · ") || "—"}</dd></div>
              {p.presentation && <div className="sm:col-span-2"><dt className="text-texte-doux">Présentation</dt><dd>{p.presentation}</dd></div>}
              <div><dt className="text-texte-doux">Inscrit le</dt><dd>{formatDate(user.createdAt)}</dd></div>
              <div><dt className="text-texte-doux">Dernière connexion</dt><dd>{user.derniereConnexion ? depuis(user.derniereConnexion) : "—"}</dd></div>
            </dl>
          </Bloc>

          <Bloc titre="Propositions et candidatures">
            {propositions.length + candidatures.length ? (
              <ul className="divide-y divide-bordure text-sm">
                {propositions.map((x) => (
                  <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <Link href={`/admin/demandes/${x.demande.id}`} className="lien">{x.demande.employeur.nomEtablissement} · {x.demande.intitule}</Link>
                    <span className="flex items-center gap-2">
                      {x.accordeAt && <Badge ton="succes">Coordonnées accordées</Badge>}
                      <Badge ton={STATUT_PROPOSITION[x.statut].ton}>{STATUT_PROPOSITION[x.statut].label}</Badge>
                    </span>
                  </li>
                ))}
                {candidatures.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <Link href={`/admin/demandes/${c.demande.id}`} className="lien">{c.demande.employeur.nomEtablissement} · {c.demande.intitule}</Link>
                    <Badge ton={STATUT_CANDIDATURE[c.statut].ton}>Candidature : {STATUT_CANDIDATURE[c.statut].label}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-texte-doux">Aucune pour le moment.</p>
            )}
          </Bloc>
        </div>

        <aside className="space-y-5">
          <Bloc titre="Vérification du profil" icone={ShieldCheck}>
            {p.statutVerification === "VERIFIE" && p.dateVerification && (
              <p className="mb-3 text-sm text-texte-doux">
                Vérifié le {formatDate(p.dateVerification)}{verifiePar?.verifiePar ? ` par ${verifiePar.verifiePar.prenom} ${verifiePar.verifiePar.nom}` : ""}.
              </p>
            )}
            {!completion.complet && <p className="mb-3 rounded-[8px] bg-ambre-50 p-2.5 text-sm text-ambre">Profil incomplet ({completion.taux} %).</p>}
            <FormulaireAction
              action={definirVerification.bind(null, id)}
              libelle="Mettre à jour"
              champs={[
                {
                  name: "statut",
                  label: "Badge",
                  type: "radio",
                  defaut: p.statutVerification,
                  options: (["NON_VERIFIE", "EN_COURS", "VERIFIE", "REFUSE"] as const).map((s) => ({ value: s, label: STATUT_VERIFICATION[s].label })),
                },
                { name: "motif", label: "Motif (si refus)", type: "textarea", optionnel: true },
              ]}
            />
          </Bloc>

          <Bloc titre="Proposer pour une demande">
            {demandesOuvertes.length ? (
              <FormulaireAction
                action={ajouterADemande.bind(null, id)}
                libelle="Présélectionner"
                champs={[
                  {
                    name: "demandeId",
                    label: "Demande en cours",
                    type: "select",
                    options: [
                      { value: "", label: "Choisir…" },
                      ...demandesOuvertes.map((d) => ({ value: d.id, label: `${metiersIds.has(d.metierId) ? "★ " : ""}${d.employeur.nomEtablissement} · ${d.intitule}` })),
                    ],
                    aide: "★ = correspond aux métiers du candidat. Il reste invisible pour l'employeur tant que vous ne le proposez pas.",
                  },
                ]}
              />
            ) : (
              <p className="text-sm text-texte-doux">Aucune demande ouverte disponible.</p>
            )}
          </Bloc>

          <Bloc titre="Notes internes" icone={StickyNote}>
            <p className="mb-3 text-xs text-texte-doux">Visibles uniquement par l&apos;agence.</p>
            <FormulaireAction action={ajouterNote.bind(null, { candidatId: id })} libelle="Ajouter la note" champs={[{ name: "contenu", label: "Nouvelle note", type: "textarea" }]} />
            <ul className="mt-4 space-y-3">
              {notes.map((n) => (
                <li key={n.id} className="rounded-[10px] bg-ambre-50/60 p-3 text-sm ring-1 ring-ambre/15">
                  <p className="whitespace-pre-line">{n.contenu}</p>
                  <p className="mt-1 text-xs text-texte-doux">{n.conseiller.prenom} {n.conseiller.nom} · {depuis(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          </Bloc>
        </aside>
      </div>
    </div>
  );
}
