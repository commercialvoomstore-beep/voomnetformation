import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Briefcase, Calendar, Clock, MapPin, Users, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { whereOffrePublique, selectOffre } from "@/lib/offres";
import { CONTRAT, TYPE_ETABLISSEMENT } from "@/lib/labels";
import { formatDate, formatSalaire } from "@/lib/format";
import { Badge, LienBouton } from "@/components/ui";
import { MetierIcone } from "@/components/public/MetierIcone";
import { BoutonWhatsApp } from "@/components/layout/WhatsApp";

async function chargerOffre(id: string) {
  return prisma.demandePersonnel.findFirst({
    where: { id, ...whereOffrePublique },
    select: { ...selectOffre, description: true, profilRecherche: true, dateDebutSouhaitee: true, reference: true },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const offre = await chargerOffre((await params).id);
  return offre ? { title: `${offre.intitule} — ${offre.employeur.nomEtablissement}` } : {};
}

export default async function PageOffre({ params }: { params: Promise<{ id: string }> }) {
  const offre = await chargerOffre((await params).id);
  if (!offre) notFound();
  const lieu = [offre.quartier?.nom, offre.ville.nom].filter(Boolean).join(", ");

  const infos = [
    { i: MapPin, l: "Lieu", v: lieu },
    { i: Briefcase, l: "Contrat", v: CONTRAT[offre.contrat] },
    { i: Wallet, l: "Salaire", v: offre.salaireMax ? `${formatSalaire(offre.salaireMin, offre.salaireMax)} / mois` : "Selon profil" },
    { i: Clock, l: "Horaires", v: offre.horaires ?? "À définir" },
    { i: Users, l: "Postes", v: String(offre.nombrePostes) },
    { i: Calendar, l: "Début souhaité", v: offre.dateDebutSouhaitee ? formatDate(offre.dateDebutSouhaitee) : "Dès que possible" },
  ];

  return (
    <div className="conteneur py-8 sm:py-12">
      <Link href="/offres" className="inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
        <ArrowLeft className="size-4" aria-hidden /> Retour aux offres
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_340px]">
        <article className="carte p-5 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-[10px] bg-primaire-50 text-primaire">
              <MetierIcone nom={offre.metier.icone} className="size-8" />
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2 text-sm text-texte-doux">
                {offre.employeur.nomEtablissement} · {TYPE_ETABLISSEMENT[offre.employeur.type]}
                {offre.urgence === "URGENTE" && <Badge ton="accent" icone={BadgeCheck}>Urgent</Badge>}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl">{offre.intitule}</h1>
              <p className="mt-1 text-xs text-texte-doux">Réf. {offre.reference}</p>
            </div>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {infos.map(({ i: I, l, v }) => (
              <div key={l} className="flex items-start gap-3 rounded-[10px] bg-fond p-3 ring-1 ring-bordure">
                <I className="mt-0.5 size-5 shrink-0 text-primaire" aria-hidden />
                <div>
                  <dt className="text-xs text-texte-doux">{l}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              </div>
            ))}
          </dl>

          {offre.description && (
            <section className="mt-8">
              <h2 className="text-lg">Le poste</h2>
              <p className="mt-2 leading-relaxed text-texte-doux">{offre.description}</p>
            </section>
          )}
          {offre.profilRecherche && (
            <section className="mt-6">
              <h2 className="text-lg">Profil recherché</h2>
              <p className="mt-2 leading-relaxed text-texte-doux">{offre.profilRecherche}</p>
            </section>
          )}
          {offre.avantages.length > 0 && (
            <section className="mt-6">
              <h2 className="text-lg">Avantages</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {offre.avantages.map((a) => <li key={a}><Badge ton="succes">{a}</Badge></li>)}
              </ul>
            </section>
          )}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="carte p-5">
            <p className="text-sm text-texte-doux">Salaire proposé</p>
            <p className="text-2xl font-bold">{formatSalaire(offre.salaireMin, offre.salaireMax)}</p>
            <LienBouton href={`/candidat/postuler/${offre.id}`} variante="accent" taille="lg" className="mt-4 w-full">
              Postuler
            </LienBouton>
            <p className="mt-3 text-xs text-texte-doux">
              Candidature en un clic avec votre profil. Pas encore de compte ?{" "}
              <Link href="/inscription?type=candidat" className="lien">Créez-le gratuitement</Link>.
            </p>
          </div>
          <div className="carte p-5 text-sm">
            <p className="font-semibold">Une question sur cette offre ?</p>
            <p className="mt-1 text-texte-doux">Nos conseillers vous répondent sur WhatsApp.</p>
            <BoutonWhatsApp
              className="mt-3 w-full justify-center"
              libelle="Écrire sur WhatsApp"
              message={`Bonjour, j'ai une question sur l'offre ${offre.reference} (${offre.intitule}).`}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
