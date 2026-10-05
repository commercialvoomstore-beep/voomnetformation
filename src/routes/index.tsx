import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";
// @ts-expect-error - JS data module without type declarations
import { SEARCH_KEYWORDS_META } from "@/components/search-keywords";

const SITE_URL = "https://www.voomnetformation.ci";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Formation Professionnelle Hôtellerie et Restauration - Côte d'Ivoire" },
      {
        name: "description",
        content:
          "VOOMNET, école hôtelière à Abidjan : formation qualifiante en hôtellerie restauration, école de cuisine, réception et tourisme en Côte d'Ivoire. Formation pour adulte, stages garantis.",
      },
      {
        name: "keywords",
        content:
          "formation hôtellerie Côte d'Ivoire, école restauration Abidjan, certification internationale hôtellerie, cabinet de formation, " +
          SEARCH_KEYWORDS_META,
      },
      { property: "og:title", content: "Formation Professionnelle Hôtellerie et Restauration - Côte d'Ivoire" },
      {
        property: "og:description",
        content:
          "VOOMNET, école hôtelière à Abidjan : formation qualifiante en hôtellerie restauration, école de cuisine, réception et tourisme en Côte d'Ivoire. Formation pour adulte, stages garantis.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
  }),
  component: SiteApp,
});
