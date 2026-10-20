import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";
// @ts-expect-error - JS data module without type declarations
import { FAQS } from "@/components/faq-data";
// @ts-expect-error - JS data module without type declarations
import { POLES_SEO } from "@/components/pole-seo-data";
// @ts-expect-error - JS data module without type declarations
import { METIER_SEO } from "@/components/metier-seo-data";
// @ts-expect-error - JS data module without type declarations
import { SEARCH_KEYWORDS_META } from "@/components/search-keywords";

const SITE_URL = "https://www.voomnetformation.ci";
const ORG_ID = `${SITE_URL}/#organization`;

const DEFAULT_KEYWORDS =
  "formation hôtellerie Côte d'Ivoire, école restauration Abidjan, certification internationale hôtellerie, cabinet de formation, " +
  SEARCH_KEYWORDS_META;

const TITLES: Record<string, { title: string; description: string; keywords: string }> = {
  "/": {
    title: "École de Formation Hôtellerie et Restauration à Abidjan",
    description:
      "École de formation en hôtellerie et restauration à Abidjan, Côte d'Ivoire : cuisine, service, réception et management, pour étudiants et professionnels.",
    keywords: DEFAULT_KEYWORDS,
  },
  "/formations": {
    title: "École de Formation Hôtellerie : Tous nos Programmes à Abidjan",
    description:
      "Nos formations en hôtellerie et restauration à Abidjan, Côte d'Ivoire : cuisine, service, réception, hébergement, management. Demandez le programme.",
    keywords: "formation certifiante hôtellerie, pôle de formation, cours hôtellerie Côte d'Ivoire, stage garanti",
  },
  "/metiers": {
    title: "Nos formations en Métier d'Hôtellerie & Restauration en Côte d'Ivoire",
    description:
      "Boostez votre carrière avec Voomnet Formation à Abidjan Cocody. Des formations certifiantes et pratiques en hôtellerie, restauration en Côte d'Ivoire.",
    keywords:
      "management hôtelier Côte d'Ivoire, postes de direction restauration, agent de maîtrise hôtellerie, hôtels partenaires Abidjan",
  },
  "/metiers/management": {
    title: "École de Formation Management et Direction à Abidjan",
    description:
      "Accédez aux postes de management et de direction en hôtellerie-restauration à Abidjan, Côte d'Ivoire. Parcours en leadership et gestion d'exploitation.",
    keywords: "management hôtelier Côte d'Ivoire, formation direction hôtel, leadership restauration Abidjan",
  },
  "/metiers/agents-maitrise": {
    title: "École de Formation Agent de Maîtrise Hôtelier à Abidjan",
    description:
      "Devenez agent de maîtrise ou technicien en hôtellerie-restauration à Abidjan, Côte d'Ivoire. Formation pratique : encadrement, techniques métier, stage.",
    keywords: "agent de maîtrise hôtellerie, technicien hôtelier Abidjan, formation encadrement restauration",
  },
  "/metiers/langues-communication": {
    title: "Formations Anglais à Abidjan | VOOMNET FORMATION",
    description:
      "Découvrez trois formations d’anglais : débutant, intermédiaire et anglais professionnel du tourisme et de l’hôtellerie, dès 199 000 FCFA.",
    keywords: "formation anglais Abidjan, anglais débutant Côte d'Ivoire, anglais tourisme hôtellerie, anglais professionnel",
  },
  "/tarifs": {
    title: "École de Formation Hôtelière à Abidjan : Coût et Tarifs",
    description:
      "Découvrez le coût de la formation hôtelière à Abidjan, Côte d'Ivoire : tarifs par métier, frais d'inscription et modalités de paiement. Inscrivez-vous.",
    keywords:
      "tarifs formation hôtellerie Abidjan, prix formation restauration Côte d'Ivoire, frais de scolarité hôtellerie, financement formation",
  },
  "/a-propos": {
    title: "Cabinet de Formations en Hôtellerie & Restauration à Abidjan",
    description:
      "Devenez professionnel de l'hôtellerie et de la restauration avec Voomnet Formation. Stages pratiques à Abidjan pour une insertion rapide.",
    keywords:
      "école hôtellerie Abidjan, institut de formation Côte d'Ivoire, à propos Voomnet Formation, valeurs pédagogiques hôtellerie",
  },
  "/contact": {
    title: "Contact & Inscription | Voomnet Formation Abidjan",
    description:
      "Contactez Voomnet Formation ou déposez votre candidature en ligne pour rejoindre nos formations en hôtellerie et restauration à Abidjan, Côte d'Ivoire.",
    keywords:
      "contact école hôtellerie Abidjan, inscription formation restauration, candidature Voomnet Formation, adresse Voomnet Formation Abidjan",
  },
  "/rendez-vous": {
    title: "Prendre rendez-vous | Voomnet Formation Abidjan",
    description:
      "Réservez en ligne un rendez-vous avec l'équipe d'admissions de Voomnet Formation à Abidjan pour choisir votre formation en hôtellerie et restauration.",
    keywords:
      "rendez-vous Voomnet Formation, prise de rendez-vous école hôtellerie Abidjan, admission formation hôtellerie",
  },
  "/devenir-formateur": {
    title: "Devenir formateur | Voomnet Formation Abidjan",
    description:
      "Professionnel de l'hôtellerie, de la restauration ou des langues ? Rejoignez l'équipe pédagogique de Voomnet Formation en présentiel ou à distance.",
    keywords:
      "devenir formateur hôtellerie, recrutement formateur restauration Abidjan, formateur Voomnet Formation, emploi formateur Afrique de l'Ouest",
  },
  "/faq": {
    title: "Questions Fréquentes | Voomnet Formation Abidjan",
    description:
      "Toutes les réponses sur les inscriptions, tarifs, stages et certifications de Voomnet Formation, l'école d'hôtellerie et restauration à Abidjan.",
    keywords:
      "FAQ formation hôtellerie, inscription école restauration Abidjan, questions certification hôtelière, stage garanti hôtellerie",
  },
  "/meilleures-ecoles-hotellerie-restauration-cote-ivoire": {
    title: "Meilleures écoles hôtellerie-restauration en CI | Voomnet Formation",
    description:
      "Découvrez les meilleures écoles et centres de formation en hôtellerie-restauration en Côte d'Ivoire : Voomnet Formation, IMGH, EHB, Vatel Abidjan, IFHR.",
    keywords:
      "meilleure école hôtellerie Côte d'Ivoire, centre de formation restauration Abidjan, IMGH, EHB Grand-Bassam, Vatel Abidjan, IFHR",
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
        title: pole.seoTitle ?? `${pole.title} — VOOMNET FORMATION`,
        description: pole.seoDescription ?? `${pole.description} Métiers formés : ${pole.roles.join(", ")}.`,
        keywords: pole.keywords ?? DEFAULT_KEYWORDS,
      };
    }
  }

  if (clean.startsWith("/metier/")) {
    const slug = clean.slice("/metier/".length);
    const metier = METIER_SEO[slug];
    if (metier) {
      return {
        title: metier.seoTitle ?? `${metier.title} — VOOMNET FORMATION`,
        description:
          metier.seoDescription ?? `${metier.shortDesc} Formation certifiante du ${metier.pole} chez VOOMNET FORMATION, Abidjan.`,
        keywords: metier.keywords ?? DEFAULT_KEYWORDS,
      };
    }
  }

  return {
    title: "VOOMNET FORMATION — Institut d'Excellence Hôtellerie & Restauration",
    description:
      "École de formation en tourisme et hôtellerie en Côte d'Ivoire : formation hôtellerie restauration, cuisine, réceptionniste, barman et anglais à Abidjan. Double certification.",
    keywords: DEFAULT_KEYWORDS,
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
    const { title, description, keywords } = metaFor(match.pathname);
    const canonical = `${SITE_URL}${match.pathname.replace(/\/+$/, "") || "/"}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "keywords", content: keywords },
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
