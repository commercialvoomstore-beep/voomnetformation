import type { Metadata } from "next";
import { SITE } from "@/lib/config";
import { PageLegale } from "@/components/public/PageLegale";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <PageLegale titre="Mentions légales" majLe="à compléter">
      <section>
        <h2>Éditeur du site</h2>
        <p>{SITE.nom}, agence de placement de personnel. Raison sociale, forme juridique, capital, numéro RCCM et compte contribuable : à compléter.</p>
        <p>Siège : {SITE.adresse}. Téléphone : {SITE.telephone}. E-mail : {SITE.email}.</p>
      </section>
      <section>
        <h2>Directeur de la publication</h2>
        <p>Nom du gérant ou du représentant légal : à compléter.</p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Base de données hébergée par Neon (à confirmer selon la région retenue).</p>
      </section>
      <section>
        <h2>Agrément</h2>
        <p>Numéro d'agrément de l'agence privée de placement délivré par l'autorité compétente : à compléter.</p>
      </section>
    </PageLegale>
  );
}
