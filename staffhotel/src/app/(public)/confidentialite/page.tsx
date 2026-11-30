import type { Metadata } from "next";
import { SITE } from "@/lib/config";
import { PageLegale } from "@/components/public/PageLegale";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Confidentialite() {
  return (
    <PageLegale titre="Politique de confidentialité" majLe="à compléter">
      <section>
        <h2>Données collectées</h2>
        <p>Identité, coordonnées, parcours professionnel, documents justificatifs (pièce d'identité, CV, diplômes) pour les candidats ; informations sur l'établissement et le contact pour les employeurs.</p>
      </section>
      <section>
        <h2>Finalités</h2>
        <p>Vérifier les profils, proposer des candidats aux employeurs, suivre les placements et facturer les prestations.</p>
      </section>
      <section>
        <h2>Destinataires</h2>
        <p>Les conseillers de {SITE.nom}. Les employeurs ne reçoivent les coordonnées d'un candidat qu'après accord de l'agence. Les prétentions salariales et les documents ne leur sont jamais transmis.</p>
      </section>
      <section>
        <h2>Vos droits</h2>
        <p>Conformément à la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel, vous disposez d'un droit d'accès, de rectification et de suppression. Écrivez à {SITE.email}.</p>
      </section>
      <section>
        <h2>Conservation</h2>
        <p>Les données sont conservées pendant la durée d'utilisation du compte, puis 3 ans après la dernière activité (durée à confirmer).</p>
      </section>
    </PageLegale>
  );
}
