import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { chercherOffres } from "@/lib/offres";
import { CONTENU_METIERS } from "@/lib/metiers-contenu";
import { LienBouton, cx } from "@/components/ui";
import { CarteOffre } from "@/components/public/CarteOffre";
import { MetierIcone } from "@/components/public/MetierIcone";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = await prisma.metier.findUnique({ where: { slug: (await params).slug } });
  return m ? { title: `${m.libelle} : offres et recrutement à Abidjan`, description: m.description ?? undefined } : {};
}

export default async function PageMetier({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const metier = await prisma.metier.findUnique({ where: { slug } });
  if (!metier || !metier.actif) notFound();

  const [offres, autres, nbCandidats] = await Promise.all([
    chercherOffres({ metiers: [slug] }, 6),
    prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" } }),
    prisma.candidat.count({ where: { statutVerification: "VERIFIE", metiers: { some: { id: metier.id } } } }),
  ]);
  const contenu = CONTENU_METIERS[slug];

  return (
    <>
      <section className="bg-primaire text-white">
        <div className="conteneur py-12 sm:py-16">
          <span className="flex size-14 items-center justify-center rounded-[12px] bg-accent">
            <MetierIcone nom={metier.icone} className="size-7" />
          </span>
          <h1 className="mt-5 text-3xl sm:text-4xl">{metier.libelle}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/80">{metier.description}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <LienBouton href={`/offres?metier=${slug}`} variante="accent">
              Voir les offres ({offres.length}) <ArrowRight className="size-4" aria-hidden />
            </LienBouton>
            <LienBouton href="/inscription?type=employeur" className="border border-white/30 bg-transparent hover:bg-white/10">
              Recruter un(e) {metier.libelle.toLowerCase()}
            </LienBouton>
          </div>
        </div>
      </section>

      <div className="conteneur grid gap-6 py-12 lg:grid-cols-3">
        {contenu && (
          <>
            <section className="carte p-6 lg:col-span-2">
              <h2 className="text-xl">Missions principales</h2>
              <ul className="mt-4 space-y-3">
                {contenu.missions.map((m) => (
                  <li key={m} className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-succes" aria-hidden />
                    {m}
                  </li>
                ))}
              </ul>
            </section>
            <div className="space-y-6">
              <section className="carte p-6">
                <h2 className="flex items-center gap-2 text-xl"><Sparkles className="size-5 text-accent" aria-hidden />Qualités attendues</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {contenu.qualites.map((q) => (
                    <li key={q} className="rounded-md bg-fond px-2.5 py-1 text-sm ring-1 ring-bordure">{q}</li>
                  ))}
                </ul>
              </section>
              <section className="carte p-6">
                <h2 className="flex items-center gap-2 text-xl"><Wallet className="size-5 text-accent" aria-hidden />Salaire indicatif</h2>
                <p className="mt-2 text-lg font-semibold">{contenu.salaire}</p>
                <p className="mt-1 text-xs text-texte-doux">Fourchette constatée à Abidjan, selon l'établissement et l'expérience.</p>
              </section>
            </div>
          </>
        )}
      </div>

      <section className="conteneur">
        <h2 className="text-2xl">Offres ouvertes</h2>
        {offres.length ? (
          <div className="mt-4 grid gap-3">{offres.map((o) => <CarteOffre key={o.id} offre={o} />)}</div>
        ) : (
          <p className="mt-3 text-texte-doux">Aucune offre ouverte pour ce métier en ce moment. Créez votre profil pour être alerté(e).</p>
        )}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="carte p-6">
            <p className="font-semibold">Vous exercez ce métier ?</p>
            <p className="mt-1 text-sm text-texte-doux">Créez votre profil, faites-le vérifier et recevez les offres qui vous correspondent.</p>
            <LienBouton href="/inscription?type=candidat" variante="contour" className="mt-4">Créer mon profil</LienBouton>
          </div>
          <div className="carte p-6">
            <p className="font-semibold">Vous recrutez ?</p>
            <p className="mt-1 text-sm text-texte-doux">{nbCandidats} profil{nbCandidats > 1 ? "s" : ""} vérifié{nbCandidats > 1 ? "s" : ""} disponible{nbCandidats > 1 ? "s" : ""} pour ce métier dans notre vivier.</p>
            <LienBouton href="/inscription?type=employeur" variante="accent" className="mt-4">Faire une demande</LienBouton>
          </div>
        </div>
      </section>

      <section className="conteneur pt-12">
        <h2 className="text-lg">Autres métiers</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {autres.map((m) => (
            <li key={m.id}>
              <Link
                href={`/metiers/${m.slug}`}
                className={cx(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium",
                  m.slug === slug ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface hover:border-primaire/50",
                )}
              >
                <MetierIcone nom={m.icone} className="size-4" />
                {m.libelle}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
