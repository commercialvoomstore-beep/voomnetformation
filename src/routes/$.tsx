import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";

const TITLES: Record<string, { title: string; description: string }> = {
  "/formations": {
    title: "Nos formations — VOOMNET FORMATION",
    description:
      "Découvrez les pôles Hébergement, Restauration, Réception / Réservation et Langues professionnelles de VOOMNET FORMATION.",
  },
  "/metiers": {
    title: "Formations par métier — VOOMNET FORMATION",
    description:
      "Découvrez les fiches métiers complètes de VOOMNET FORMATION : management, cuisine, salle, bar, réception, housekeeping et plus.",
  },
  "/tarifs": {
    title: "Tarifs des formations — VOOMNET FORMATION",
    description:
      "Consultez les tarifs en FCFA de chaque formation : serveur, maître d'hôtel, commis de cuisine, gouvernante, réceptionniste, barman et plus.",
  },
  "/a-propos": {
    title: "À propos — VOOMNET FORMATION",
    description:
      "VOOMNET FORMATION, institut d'excellence dédié aux métiers de l'hôtellerie et de la restauration en Afrique de l'Ouest.",
  },
  "/contact": {
    title: "Contact & candidature — VOOMNET FORMATION",
    description:
      "Contactez VOOMNET FORMATION ou déposez votre candidature en ligne pour rejoindre nos formations en hôtellerie et restauration.",
  },
  "/faq": {
    title: "Questions fréquentes — VOOMNET FORMATION",
    description:
      "Réponses aux questions les plus fréquentes sur les inscriptions, les tarifs, les stages et les certifications VOOMNET FORMATION.",
  },
};

function metaFor(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (TITLES[clean]) return TITLES[clean];
  if (clean.startsWith("/formations/")) {
    const slug = clean.slice("/formations/".length).replace(/-/g, " ");
    return {
      title: `Pôle ${slug} — VOOMNET FORMATION`,
      description: `Programme détaillé du pôle ${slug} : modules, durée et débouchés professionnels chez VOOMNET FORMATION.`,
    };
  }
  if (clean.startsWith("/metier/")) {
    const slug = clean.slice("/metier/".length).replace(/-/g, " ");
    return {
      title: `Formation ${slug} — VOOMNET FORMATION`,
      description: `Fiche métier ${slug} : contenu de la formation, durée, certification et candidature chez VOOMNET FORMATION.`,
    };
  }
  return {
    title: "VOOMNET FORMATION — Institut d'Excellence Hôtellerie & Restauration",
    description:
      "Formations professionnelles en hôtellerie, restauration, réception et anglais professionnel avec double certification internationale.",
  };
}

export const Route = createFileRoute("/$")({
  head: ({ match }) => {
    const { title, description } = metaFor(match.pathname);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: SiteApp,
});
