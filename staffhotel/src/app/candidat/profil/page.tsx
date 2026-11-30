import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Circle, ExternalLink, FileText, GraduationCap, Info, Trash2 } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { chargerProfil, completionDe } from "@/lib/candidat";
import { ETAPES_PROFIL } from "@/lib/completion";
import { STATUT_DOCUMENT, TYPE_DOCUMENT } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { Alerte, Badge, LienBouton, cx } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { EtapeCompetences, EtapeIdentite, EtapeMetier, FormDocument, FormExperience, FormFormation } from "./Etapes";
import { supprimerDocument, supprimerExperience, supprimerFormation } from "./actions";
import { demanderVerification } from "../actions";

export const metadata: Metadata = { title: "Mon profil" };

const moisAnnee = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" });
const isoJour = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

export default async function MonProfil({ searchParams }: { searchParams: Promise<{ etape?: string; postuler?: string; termine?: string }> }) {
  const u = await exigerRole("CANDIDAT");
  const sp = await searchParams;
  const etape = Math.min(6, Math.max(1, Number(sp.etape) || 1));
  const postuler = sp.postuler && /^[a-z0-9]+$/i.test(sp.postuler) ? sp.postuler : undefined;

  const [profil, metiers, villes, offre] = await Promise.all([
    chargerProfil(u.id),
    prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" }, select: { id: true, libelle: true } }),
    prisma.ville.findMany({ orderBy: { ordre: "asc" }, include: { quartiers: { orderBy: { nom: "asc" } } } }),
    postuler ? prisma.demandePersonnel.findUnique({ where: { id: postuler }, select: { intitule: true } }) : null,
  ]);
  const completion = completionDe(profil);
  const q = postuler ? `&postuler=${postuler}` : "";
  const lienEtape = (n: number) => `/candidat/profil?etape=${n}${q}`;
  const info = ETAPES_PROFIL[etape - 1];

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* Progression */}
      <aside className="space-y-4">
        <div className="carte p-5">
          <p className="text-sm text-texte-doux">Profil complété</p>
          <p className="text-3xl font-bold">{completion.taux} %</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-fond ring-1 ring-bordure" aria-hidden>
            <div className="h-full rounded-full bg-primaire" style={{ width: `${completion.taux}%` }} />
          </div>
          <nav className="mt-5" aria-label="Étapes du profil">
            <ol className="space-y-1">
              {ETAPES_PROFIL.map((e) => {
                const fait = completion.etats[e.cle];
                return (
                  <li key={e.n}>
                    <Link
                      href={lienEtape(e.n)}
                      aria-current={e.n === etape ? "step" : undefined}
                      className={cx(
                        "flex items-center gap-3 rounded-[8px] px-2.5 py-2 text-sm font-medium",
                        e.n === etape ? "bg-primaire text-white" : "hover:bg-fond",
                      )}
                    >
                      <span
                        className={cx(
                          "flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                          fait ? "bg-succes text-white" : e.n === etape ? "bg-white/20" : "bg-fond ring-1 ring-bordure",
                        )}
                      >
                        {fait ? <Check className="size-3.5" aria-label="complété" /> : e.n}
                      </span>
                      <span className="flex-1">{e.titre}</span>
                      {!e.obligatoire && <span className={cx("text-xs", e.n === etape ? "text-white/70" : "text-texte-doux")}>facultatif</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </aside>

      <section className="space-y-4">
        {postuler && offre && !completion.complet && (
          <Alerte ton="ambre" titre={`Complétez votre profil pour postuler à « ${offre.intitule} »`}>
            Encore {ETAPES_PROFIL.filter((e) => e.obligatoire && !completion.etats[e.cle]).map((e) => e.titre.toLowerCase()).join(", ")}. Vous serez ramené(e) à l&apos;offre ensuite.
          </Alerte>
        )}
        {sp.termine && (
          completion.complet ? (
            <Alerte ton="succes" titre="Votre profil est complet">
              {profil.statutVerification === "NON_VERIFIE" || profil.statutVerification === "REFUSE"
                ? "Demandez sa vérification pour être proposé(e) en priorité aux employeurs."
                : "Vous pouvez postuler aux offres."}
            </Alerte>
          ) : (
            <Alerte ton="ambre">Il manque encore des informations obligatoires (étapes sans coche verte).</Alerte>
          )
        )}

        <div className="carte p-5 sm:p-7">
          <p className="text-sm font-medium text-accent-600">Étape {etape} sur 6</p>
          <h1 className="mt-1 text-2xl">{info.titre}</h1>
          <div className="mt-6">
            {etape === 1 && (
              <EtapeIdentite
                postuler={postuler}
                villes={villes.map((v) => ({ ville: v.nom, quartiers: v.quartiers.map((x) => ({ id: x.id, nom: x.nom })) }))}
                valeurs={{
                  prenom: profil.prenom,
                  nom: profil.nom,
                  sexe: profil.sexe ?? "",
                  dateNaissance: isoJour(profil.dateNaissance),
                  telephoneContact: profil.telephoneContact ?? "",
                  whatsapp: profil.whatsapp ?? "",
                  quartierId: profil.quartierId ?? "",
                  aPhoto: Boolean(profil.photoUrl),
                }}
              />
            )}

            {etape === 2 && (
              <EtapeMetier
                postuler={postuler}
                metiers={metiers}
                valeurs={{
                  metiers: profil.metiers.map((m) => m.id),
                  niveau: profil.niveau ?? "",
                  disponibilite: profil.disponibilite,
                  typesContrat: profil.typesContrat,
                  pretentionSalariale: profil.pretentionSalariale ? String(profil.pretentionSalariale) : "",
                  presentation: profil.presentation ?? "",
                }}
              />
            )}

            {etape === 3 && (
              <div className="space-y-6">
                {profil.niveau === "DEBUTANT" && (
                  <p className="flex gap-2 text-sm text-texte-doux"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />Vous êtes débutant(e) : cette étape est facultative, mais un stage ou un petit job compte !</p>
                )}
                {profil.experiences.length > 0 && (
                  <ul className="divide-y divide-bordure rounded-[10px] ring-1 ring-bordure">
                    {profil.experiences.map((x) => (
                      <li key={x.id} className="flex items-start justify-between gap-3 p-4">
                        <div>
                          <p className="font-semibold">{x.poste} · {x.etablissement}</p>
                          <p className="text-sm text-texte-doux">
                            {moisAnnee.format(x.dateDebut)} – {x.dateFin ? moisAnnee.format(x.dateFin) : "aujourd'hui"}
                            {x.ville ? ` · ${x.ville}` : ""}
                          </p>
                          {x.referenceNom && (
                            <p className="mt-1 text-xs text-texte-doux">
                              Référence : {x.referenceNom} {x.referenceVerifiee && <Badge ton="succes" className="ml-1">vérifiée</Badge>}
                            </p>
                          )}
                        </div>
                        <form action={supprimerExperience.bind(null, x.id)}>
                          <button className="rounded p-2 text-texte-doux hover:bg-erreur-50 hover:text-erreur" aria-label={`Supprimer l'expérience ${x.poste}`}>
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
                <div>
                  <h2 className="mb-3 text-base">Ajouter une expérience</h2>
                  <FormExperience metiers={metiers} />
                </div>
              </div>
            )}

            {etape === 4 && (
              <div className="space-y-6">
                {profil.formations.length > 0 && (
                  <ul className="divide-y divide-bordure rounded-[10px] ring-1 ring-bordure">
                    {profil.formations.map((f) => (
                      <li key={f.id} className="flex items-start justify-between gap-3 p-4">
                        <div className="flex gap-3">
                          <GraduationCap className="mt-0.5 size-5 shrink-0 text-primaire" aria-hidden />
                          <div>
                            <p className="font-semibold">{f.intitule}</p>
                            <p className="text-sm text-texte-doux">{f.etablissement}{f.annee ? ` · ${f.annee}` : ""}{f.diplomeObtenu ? "" : " · non obtenu"}</p>
                          </div>
                        </div>
                        <form action={supprimerFormation.bind(null, f.id)}>
                          <button className="rounded p-2 text-texte-doux hover:bg-erreur-50 hover:text-erreur" aria-label={`Supprimer la formation ${f.intitule}`}>
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
                <div>
                  <h2 className="mb-3 text-base">Ajouter une formation</h2>
                  <FormFormation />
                </div>
              </div>
            )}

            {etape === 5 && <EtapeCompetences postuler={postuler} valeurs={{ langues: profil.langues, competences: profil.competences }} />}

            {etape === 6 && (
              <div className="space-y-6">
                <p className="text-sm text-texte-doux">
                  Obligatoires : <strong className="text-texte">pièce d&apos;identité</strong> (CNI ou passeport) et <strong className="text-texte">CV</strong>.
                  Les diplômes et attestations de travail accélèrent la vérification. Vos documents ne sont visibles que par l&apos;agence.
                </p>
                {profil.documents.length > 0 && (
                  <ul className="divide-y divide-bordure rounded-[10px] ring-1 ring-bordure">
                    {profil.documents.map((d) => {
                      const s = STATUT_DOCUMENT[d.statutControle];
                      return (
                        <li key={d.id} className="flex flex-wrap items-center gap-3 p-4">
                          <FileText className="size-5 shrink-0 text-primaire" aria-hidden />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">{TYPE_DOCUMENT[d.type]}</p>
                            <p className="truncate text-sm text-texte-doux">{d.nomFichier} · {formatDate(d.createdAt)}</p>
                            {d.motifRefus && <p className="text-sm text-erreur">Refusé : {d.motifRefus}</p>}
                          </div>
                          <Badge ton={s.ton}>{s.label}</Badge>
                          <a href={`/api/fichiers/${d.fichierUrl}`} target="_blank" rel="noopener" className="rounded p-2 text-texte-doux hover:bg-fond hover:text-texte" aria-label={`Ouvrir ${d.nomFichier}`}>
                            <ExternalLink className="size-4" aria-hidden />
                          </a>
                          {d.statutControle !== "VALIDE" && (
                            <form action={supprimerDocument.bind(null, d.id)}>
                              <button className="rounded p-2 text-texte-doux hover:bg-erreur-50 hover:text-erreur" aria-label={`Supprimer ${d.nomFichier}`}>
                                <Trash2 className="size-4" aria-hidden />
                              </button>
                            </form>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
                <div>
                  <h2 className="mb-3 text-base">Ajouter un document</h2>
                  <FormDocument
                    types={(["CNI", "PASSEPORT", "CV", "DIPLOME", "ATTESTATION_TRAVAIL", "CASIER_JUDICIAIRE", "CERTIFICAT_MEDICAL", "AUTRE"] as const).map((t) => ({ id: t, libelle: TYPE_DOCUMENT[t] }))}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Navigation entre étapes à liste (3, 4, 6) */}
          {[3, 4, 6].includes(etape) && (
            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-bordure pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Link href={lienEtape(etape - 1)} className="inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
                <ArrowLeft className="size-4" aria-hidden /> Étape précédente
              </Link>
              {etape < 6 ? (
                <LienBouton href={lienEtape(etape + 1)} variante="accent">Continuer <ArrowRight className="size-4" aria-hidden /></LienBouton>
              ) : postuler && completion.complet ? (
                <LienBouton href={`/candidat/postuler/${postuler}`} variante="accent">Revenir à l&apos;offre <ArrowRight className="size-4" aria-hidden /></LienBouton>
              ) : completion.complet && (profil.statutVerification === "NON_VERIFIE" || profil.statutVerification === "REFUSE") ? (
                <form action={demanderVerification}>
                  <BoutonEnvoi>Demander la vérification de mon profil</BoutonEnvoi>
                </form>
              ) : (
                <LienBouton href="/candidat/tableau-de-bord" variante="accent">Voir les offres <ArrowRight className="size-4" aria-hidden /></LienBouton>
              )}
            </div>
          )}
          {[2, 5].includes(etape) && (
            <Link href={lienEtape(etape - 1)} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
              <ArrowLeft className="size-4" aria-hidden /> Étape précédente
            </Link>
          )}
        </div>

        {!completion.complet && (
          <p className="flex items-center gap-2 text-sm text-texte-doux">
            <Circle className="size-3" aria-hidden /> Étapes obligatoires restantes :{" "}
            {ETAPES_PROFIL.filter((e) => e.obligatoire && !completion.etats[e.cle]).map((e, i, arr) => (
              <span key={e.n}><Link href={lienEtape(e.n)} className="lien">{e.titre}</Link>{i < arr.length - 1 ? "," : ""}</span>
            ))}
          </p>
        )}
      </section>
    </div>
  );
}
