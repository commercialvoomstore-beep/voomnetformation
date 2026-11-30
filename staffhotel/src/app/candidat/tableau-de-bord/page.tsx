import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, Clock, History, SearchX, ShieldCheck, X } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { chargerProfil, completionDe } from "@/lib/candidat";
import { chercherOffres, compterOffresParMetier, lireFiltres } from "@/lib/offres";
import { STATUT_VERIFICATION } from "@/lib/labels";
import { suiviCandidat } from "@/lib/suivi";
import { formatDate } from "@/lib/format";
import { Alerte, Avatar, Badge, Bouton, Vide, cx } from "@/components/ui";
import { CarteOffre } from "@/components/public/CarteOffre";
import { FiltresOffres } from "@/components/public/FiltresOffres";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { marquerNotificationLue } from "@/components/layout/actions";
import { demanderVerification, postuler } from "../actions";

export const metadata: Metadata = { title: "Mes offres" };

export default async function TableauDeBordCandidat({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const u = await exigerRole("CANDIDAT");
  const sp = await searchParams;
  const profil = await chargerProfil(u.id);
  const completion = completionDe(profil);

  // Sans filtre explicite, on propose les offres des métiers du profil.
  const filtres = lireFiltres(sp);
  const parDefaut = sp.f === undefined;
  if (parDefaut) filtres.metiers = profil.metiers.map((m) => m.slug);

  const [offres, metiers, villes, comptes, candidatures, alerte] = await Promise.all([
    chercherOffres(filtres),
    prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" } }),
    prisma.ville.findMany({ orderBy: { ordre: "asc" } }),
    compterOffresParMetier(),
    prisma.candidature.findMany({
      where: { candidatId: u.id, statut: { not: "RETIREE" } },
      orderBy: { createdAt: "desc" },
      include: {
        demande: { select: { id: true, intitule: true, employeur: { select: { nomEtablissement: true } } } },
        proposition: { select: { statut: true } },
      },
    }),
    prisma.notification.findFirst({ where: { userId: u.id, lu: false, type: "NOUVELLE_OFFRE" }, orderBy: { createdAt: "desc" } }),
  ]);
  const nb = new Map(comptes.map((c) => [c.metierId, c._count]));
  const dejaPostule = new Set(candidatures.map((c) => c.demandeId));
  const verif = STATUT_VERIFICATION[profil.statutVerification];

  const lienTri = (tri: string) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of [v].flat()) if (x && k !== "tri") p.append(k, x);
    if (parDefaut) for (const m of filtres.metiers ?? []) p.append("metier", m);
    p.set("tri", tri);
    p.set("f", "1");
    return `?${p}`;
  };

  return (
    <div className="space-y-5">
      {sp.erreur === "offre" && <Alerte ton="erreur">Cette offre n&apos;est plus disponible.</Alerte>}

      {alerte && (
        <div className="flex items-center gap-3 rounded-[12px] border border-accent/40 bg-accent-50 px-4 py-3">
          <Bell className="size-5 shrink-0 text-accent-600" aria-hidden />
          <Link href={alerte.lien ?? "#"} className="flex-1 font-semibold hover:underline">
            {alerte.titre} : {alerte.contenu}
          </Link>
          <form action={marquerNotificationLue.bind(null, alerte.id)}>
            <button className="rounded p-1 hover:bg-accent/10" aria-label="Masquer la notification">
              <X className="size-5" aria-hidden />
            </button>
          </form>
        </div>
      )}

      {/* Accueil + complétion */}
      <section className="grid gap-5 rounded-[12px] border border-succes/20 bg-succes-50 p-5 md:grid-cols-[1fr_auto_1fr] md:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <Avatar prenom={profil.prenom} nom={profil.nom} taille="lg" />
          <div>
            <h1 className="text-2xl">Bonjour {profil.prenom} !</h1>
            <p className="text-texte-doux">Voici les offres qui correspondent à votre profil.</p>
            <div className="mt-2">
              <Badge ton={verif.ton} icone={profil.statutVerification === "VERIFIE" ? ShieldCheck : Clock}>{verif.label}</Badge>
            </div>
          </div>
        </div>
        <span className="hidden h-16 w-px bg-succes/20 md:block" aria-hidden />
        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="font-semibold">Profil complété à {completion.taux} %</p>
            {completion.taux < 100 && (
              <Link href={`/candidat/profil${completion.premiereManquante ? `?etape=${completion.premiereManquante}` : ""}`} className="lien inline-flex items-center gap-1 text-sm">
                Compléter <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={completion.taux} aria-valuemin={0} aria-valuemax={100} aria-label="Complétion du profil">
            <div className="h-full rounded-full bg-primaire transition-all" style={{ width: `${completion.taux}%` }} />
          </div>
          {completion.complet && (profil.statutVerification === "NON_VERIFIE" || profil.statutVerification === "REFUSE") ? (
            <form action={demanderVerification} className="mt-3">
              <Bouton taille="sm" variante="contour"><ShieldCheck className="size-4" aria-hidden /> Demander la vérification de mon profil</Bouton>
            </form>
          ) : !completion.complet ? (
            <p className="mt-2 text-sm text-texte-doux">Un profil complet est nécessaire pour postuler.</p>
          ) : profil.statutVerification === "EN_COURS" ? (
            <p className="mt-2 text-sm text-texte-doux">Votre profil est en cours de vérification par un conseiller.</p>
          ) : (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-succes"><CheckCircle2 className="size-4" aria-hidden />Profil vérifié : vous êtes prioritaire auprès des employeurs.</p>
          )}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside>
          <FiltresOffres
            action="/candidat/tableau-de-bord"
            filtres={filtres}
            metiers={metiers.map((m) => ({ slug: m.slug, libelle: m.libelle, nb: nb.get(m.id) ?? 0 }))}
            villes={villes}
          />
        </aside>

        <div className="space-y-5">
          <section aria-live="polite">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-lg font-bold">
                {offres.length} offre{offres.length > 1 ? "s" : ""} trouvée{offres.length > 1 ? "s" : ""}
                {parDefaut && profil.metiers.length > 0 && <span className="ml-2 text-sm font-normal text-texte-doux">pour vos métiers</span>}
              </p>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-texte-doux">Trier par :</span>
                {[["recentes", "Plus récentes"], ["salaire", "Salaire"]].map(([v, l]) => (
                  <Link key={v} href={lienTri(v)} className={cx("rounded-md px-2.5 py-1.5 font-medium", filtres.tri === v ? "bg-primaire text-white" : "hover:bg-surface")}>
                    {l}
                  </Link>
                ))}
              </div>
            </div>
            {offres.length ? (
              <div className="grid gap-3">
                {offres.map((o) => (
                  <CarteOffre
                    key={o.id}
                    offre={o}
                    action={
                      dejaPostule.has(o.id) ? (
                        <Badge ton="succes" icone={CheckCircle2} className="px-3 py-2 text-sm">Candidature envoyée</Badge>
                      ) : (
                        <form action={postuler.bind(null, o.id)}>
                          <BoutonEnvoi className="px-6">Postuler</BoutonEnvoi>
                        </form>
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <Vide
                icone={SearchX}
                titre="Aucune offre pour ces critères"
                texte="Élargissez les filtres : de nouvelles offres sont publiées chaque semaine."
                action={<Link href="/candidat/tableau-de-bord?f=1" className="lien">Voir toutes les offres</Link>}
              />
            )}
          </section>

          {/* Candidatures récentes */}
          <section className="carte overflow-hidden">
            <div className="flex items-center justify-between gap-2 bg-primaire px-4 py-3 text-white">
              <h2 className="flex items-center gap-2 text-base"><History className="size-5" aria-hidden />Mes candidatures récentes</h2>
              <Link href="/candidat/candidatures" className="inline-flex items-center gap-1 text-sm hover:underline">
                Tout voir <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {candidatures.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="bg-creme text-left">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Poste</th>
                      <th className="px-4 py-2.5 font-semibold">Établissement</th>
                      <th className="px-4 py-2.5 font-semibold">Date</th>
                      <th className="px-4 py-2.5 font-semibold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bordure">
                    {candidatures.slice(0, 5).map((c) => {
                      const s = suiviCandidat(c.statut, c.proposition?.statut);
                      return (
                        <tr key={c.id}>
                          <td className="px-4 py-3 font-medium">{c.demande.intitule}</td>
                          <td className="px-4 py-3">{c.demande.employeur.nomEtablissement}</td>
                          <td className="px-4 py-3">{formatDate(c.createdAt)}</td>
                          <td className="px-4 py-3"><Badge ton={s.ton}>{s.label}</Badge></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-4 py-6 text-center text-sm text-texte-doux">Vous n&apos;avez pas encore postulé.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
