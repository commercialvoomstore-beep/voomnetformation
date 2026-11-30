import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  FileSearch,
  Handshake,
  PhoneCall,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { chercherOffres } from "@/lib/offres";
import { LienBouton } from "@/components/ui";
import { CarteOffre } from "@/components/public/CarteOffre";
import { MetierIcone } from "@/components/public/MetierIcone";
import { BoutonWhatsApp } from "@/components/layout/WhatsApp";

export default async function Accueil() {
  const [verifies, employeurs, placements, metiers, offres] = await Promise.all([
    prisma.candidat.count({ where: { statutVerification: "VERIFIE" } }),
    prisma.employeur.count({ where: { statutValidation: "VALIDE" } }),
    prisma.placement.count(),
    prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" } }),
    chercherOffres({ tri: "recentes" }, 4),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="bg-primaire text-white">
        <div className="conteneur grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm">
              <BadgeCheck className="size-4 text-accent" aria-hidden /> Profils vérifiés par notre agence
            </p>
            <h1 className="text-3xl leading-tight sm:text-5xl">
              Le bon personnel pour votre hôtel ou restaurant, <span className="text-accent">sous 24 h</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Serveurs, cuisiniers, réceptionnistes, femmes de chambre, barmen… Nous présélectionnons 3 à 5 candidats vérifiés
              pour chaque poste, à Abidjan et dans toute la Côte d'Ivoire.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LienBouton href="/inscription?type=employeur" variante="accent" taille="lg">
                Je recrute <ArrowRight className="size-5" aria-hidden />
              </LienBouton>
              <LienBouton href="/offres" taille="lg" className="border border-white/30 bg-transparent hover:bg-white/10">
                Je cherche un emploi
              </LienBouton>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            {[
              { v: verifies, l: "candidats vérifiés", i: UserCheck },
              { v: employeurs, l: "établissements partenaires", i: Handshake },
              { v: placements, l: "placements réalisés", i: BadgeCheck },
            ].map(({ v, l, i: I }) => (
              <div key={l} className="rounded-[12px] border border-white/15 bg-white/5 p-4 lg:flex lg:items-center lg:gap-4">
                <I className="mb-2 size-6 text-accent lg:mb-0" aria-hidden />
                <div>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-bold sm:text-3xl">{v}</dd>
                  <dd className="text-xs text-white/70 sm:text-sm">{l}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="conteneur py-16">
        <h2 className="text-2xl sm:text-3xl">Comment ça marche pour les employeurs</h2>
        <p className="mt-2 max-w-2xl text-texte-doux">Un interlocuteur unique, des profils contrôlés, et vous ne payez qu'au placement confirmé.</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            { i: FileSearch, t: "1. Votre demande", d: "Décrivez le poste en 2 minutes : métier, nombre, horaires, salaire, urgence." },
            { i: Users, t: "2. Présélection", d: "Votre conseiller vous propose 3 à 5 candidats vérifiés sous 24 h." },
            { i: PhoneCall, t: "3. Entretiens", d: "Nous organisons les entretiens ou essais avec les candidats retenus." },
            { i: Handshake, t: "4. Placement", d: "Le candidat est en poste, nous assurons le suivi pendant la période d'essai." },
          ].map(({ i: I, t, d }) => (
            <li key={t} className="carte p-5">
              <span className="flex size-11 items-center justify-center rounded-full bg-primaire-50 text-primaire">
                <I className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base">{t}</h3>
              <p className="mt-1 text-sm text-texte-doux">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Métiers */}
      <section className="border-y border-bordure bg-surface">
        <div className="conteneur py-16">
          <h2 className="text-2xl sm:text-3xl">Les métiers que nous plaçons</h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {metiers.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/metiers/${m.slug}`}
                  className="flex h-full flex-col items-start gap-3 rounded-[12px] border border-bordure bg-fond p-4 hover:border-primaire/50"
                >
                  <MetierIcone nom={m.icone} className="size-6 text-accent" />
                  <span className="text-sm font-semibold">{m.libelle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Offres récentes */}
      <section className="conteneur py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl">Offres d'emploi récentes</h2>
            <p className="mt-1 text-texte-doux">Postulez en un clic avec votre profil vérifié.</p>
          </div>
          <Link href="/offres" className="lien inline-flex items-center gap-1">
            Toutes les offres <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-6 grid gap-3">
          {offres.map((o) => <CarteOffre key={o.id} offre={o} />)}
        </div>
      </section>

      {/* Confiance */}
      <section className="conteneur">
        <div className="grid gap-6 rounded-[16px] bg-creme p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl">Chaque profil est vérifié par l'agence</h2>
            <p className="mt-3 text-texte-doux">
              Avant d'être proposé à un employeur, chaque candidat passe par trois contrôles. Ses coordonnées ne sont communiquées
              qu'après notre accord, pour protéger candidats et établissements.
            </p>
          </div>
          <ul className="grid gap-3">
            {[
              { i: ShieldCheck, t: "Pièces d'identité et diplômes contrôlés" },
              { i: Users, t: "Entretien individuel avec un conseiller" },
              { i: PhoneCall, t: "Prise de références auprès des anciens employeurs" },
              { i: Clock, t: "Suivi pendant toute la période d'essai" },
            ].map(({ i: I, t }) => (
              <li key={t} className="flex items-center gap-3 rounded-[10px] bg-surface p-3.5 ring-1 ring-bordure">
                <I className="size-5 shrink-0 text-succes" aria-hidden />
                <span className="font-medium">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="conteneur pt-16">
        <div className="flex flex-col gap-6 rounded-[16px] bg-primaire p-6 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Clock className="mt-1 size-10 shrink-0 text-white/90" aria-hidden />
            <div>
              <h2 className="text-2xl">Besoin de personnel rapidement ?</h2>
              <p className="mt-1 text-white/80">Nous vous présélectionnons 3 à 5 candidats sous 24 h.</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <LienBouton href="/inscription?type=employeur" variante="accent" taille="lg">
              Nouvelle demande de personnel <ArrowRight className="size-5" aria-hidden />
            </LienBouton>
            <BoutonWhatsApp libelle="WhatsApp" className="h-12 border border-white/30 bg-transparent px-5 hover:bg-white/10" />
          </div>
        </div>
      </section>
    </>
  );
}
