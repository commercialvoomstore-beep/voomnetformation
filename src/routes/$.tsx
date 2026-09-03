import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";
// @ts-expect-error - JS data module without type declarations
import { FAQS } from "@/components/faq-data";
// @ts-expect-error - JS data module without type declarations
import { POLES_SEO } from "@/components/pole-seo-data";
// @ts-expect-error - JS data module without type declarations
import { METIER_SEO } from "@/components/metier-seo-data";

const SITE_URL = "https://www.voomnetformation.ci";
const ORG_ID = `${SITE_URL}/#organization`;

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

  if (TITLES[clean]) return { ...TITLES[clean] };

  if (clean.startsWith("/formations/")) {
    const slug = clean.slice("/formations/".length);
    const pole = POLES_SEO[slug];
    if (pole) {
      return {
        title: `${pole.title} — VOOMNET FORMATION`,
        description: `${pole.description} Métiers formés : ${pole.roles.join(", ")}.`,
      };
    }
  }

  if (clean.startsWith("/metier/")) {
    const slug = clean.slice("/metier/".length);
    const metier = METIER_SEO[slug];
    if (metier) {
      return {
        title: `${metier.title} — VOOMNET FORMATION`,
        description: `${metier.shortDesc} Formation certifiante du ${metier.pole} chez VOOMNET FORMATION, Abidjan.`,
      };
    }
  }

  return {
    title: "VOOMNET FORMATION — Institut d'Excellence Hôtellerie & Restauration",
    description:
      "Formations professionnelles en hôtellerie, restauration, réception et anglais professionnel avec double certification internationale.",
  };
}

function schemasFor(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const scripts: Array<{ type: string; children: string }> = [];

  if (clean === "/faq") {
    scripts.push({
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((faq: { question: string; answer: string }) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      }),
    });
  }

  if (clean.startsWith("/metier/")) {
    const slug = clean.slice("/metier/".length);
    const metier = METIER_SEO[slug];
    if (metier) {
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Course",
          name: `Formation ${metier.title}`,
          description: metier.shortDesc,
          provider: { "@id": ORG_ID },
          about: metier.pole,
          inLanguage: "fr",
          ...(metier.price
            ? {
                offers: {
                  "@type": "Offer",
                  price: metier.price,
                  priceCurrency: "XOF",
                  availability: "https://schema.org/InStock",
                  url: `${SITE_URL}${clean}`,
                },
              }
            : {}),
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "onsite",
            location: {
              "@type": "Place",
              name: "VOOMNET FORMATION, Abidjan",
              address: { "@type": "PostalAddress", addressLocality: "Abidjan", addressCountry: "CI" },
            },
          },
        }),
      });
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Métiers", item: `${SITE_URL}/metiers` },
            { "@type": "ListItem", position: 3, name: metier.title, item: `${SITE_URL}${clean}` },
          ],
        }),
      });
    }
  }

  return scripts;
}

export const Route = createFileRoute("/$")({
  head: ({ match }) => {
    const { title, description } = metaFor(match.pathname);
    const canonical = `${SITE_URL}${match.pathname.replace(/\/+$/, "") || "/"}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonical },
        { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: schemasFor(match.pathname),
    };
  },
  component: SiteApp,
});
