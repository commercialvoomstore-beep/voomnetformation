import type { Metadata } from "next";
import { Eye, HeartHandshake, ShieldCheck, Timer } from "lucide-react";
import { SITE } from "@/lib/config";
import { LienBouton } from "@/components/ui";

export const metadata: Metadata = { title: "À propos" };

export default function APropos() {
  return (
    <div className="conteneur py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="font-semibold text-accent">À propos</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Une agence spécialisée dans l'hôtellerie-restauration ivoirienne</h1>
        <p className="mt-5 text-lg leading-relaxed text-texte-doux">
          {SITE.nom} met en relation les hôtels, restaurants, traiteurs et organisateurs d'événements avec du personnel qualifié
          et vérifié. Notre conviction : un bon recrutement repose sur la connaissance du métier, la vérification sérieuse des
          profils et un suivi humain après l'embauche.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { i: ShieldCheck, t: "Vérification", d: "Pièces, diplômes, entretien et références : chaque profil proposé a été contrôlé." },
          { i: Timer, t: "Réactivité", d: "3 à 5 candidats présélectionnés sous 24 h pour les demandes urgentes." },
          { i: Eye, t: "Transparence", d: "Commission payée uniquement au placement confirmé, sans frais pour les candidats." },
          { i: HeartHandshake, t: "Suivi", d: "Un conseiller dédié accompagne l'employeur et le candidat pendant la période d'essai." },
        ].map(({ i: I, t, d }) => (
          <div key={t} className="carte p-5">
            <I className="size-7 text-accent" aria-hidden />
            <h2 className="mt-3 text-lg">{t}</h2>
            <p className="mt-1 text-sm text-texte-doux">{d}</p>
          </div>
        ))}
      </div>

      <section className="mt-12 grid gap-8 rounded-[16px] bg-creme p-6 sm:p-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl">Gratuit pour les candidats</h2>
          <p className="mt-2 text-texte-doux">
            L'inscription, la vérification du profil et le placement sont entièrement gratuits pour les candidats. Aucune somme ne
            peut vous être demandée par un conseiller.
          </p>
          <LienBouton href="/inscription?type=candidat" variante="contour" className="mt-5">Créer mon profil</LienBouton>
        </div>
        <div>
          <h2 className="text-2xl">Pour les employeurs</h2>
          <p className="mt-2 text-texte-doux">
            Vous déposez vos besoins, nous recherchons et présélectionnons. Vous ne réglez notre commission qu'une fois le candidat
            en poste, par Wave, mobile money ou virement.
          </p>
          <LienBouton href="/inscription?type=employeur" variante="accent" className="mt-5">Demander du personnel</LienBouton>
        </div>
      </section>
    </div>
  );
}
