import type { Metadata } from "next";
import { SITE } from "@/lib/config";
import { PageLegale } from "@/components/public/PageLegale";

export const metadata: Metadata = { title: "Conditions générales d'utilisation" };

export default function CGU() {
  return (
    <PageLegale titre="Conditions générales d'utilisation" majLe="à compléter">
      <section>
        <h2>1. Objet</h2>
        <p>Les présentes conditions encadrent l'utilisation de la plateforme {SITE.nom}, qui met en relation des employeurs du secteur hôtellerie-restauration et des candidats.</p>
      </section>
      <section>
        <h2>2. Comptes</h2>
        <p>Le candidat s'engage à fournir des informations exactes et des documents authentiques. Les comptes employeurs sont activés après validation par l'agence. L'agence peut suspendre tout compte en cas de fausse déclaration.</p>
      </section>
      <section>
        <h2>3. Gratuité pour les candidats</h2>
        <p>L'inscription et le placement sont gratuits pour les candidats. Aucune somme ne peut leur être réclamée.</p>
      </section>
      <section>
        <h2>4. Rémunération de l'agence</h2>
        <p>L'employeur règle une commission à la confirmation du placement, selon le barème convenu dans son contrat de prestation.</p>
      </section>
      <section>
        <h2>5. Confidentialité des candidats</h2>
        <p>Les coordonnées des candidats ne sont communiquées à un employeur qu'après accord de l'agence et pour la seule demande concernée. Tout démarchage direct contournant l'agence est interdit.</p>
      </section>
    </PageLegale>
  );
}
