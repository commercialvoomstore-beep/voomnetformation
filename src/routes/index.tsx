import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";
// @ts-expect-error - JS data module without type declarations
import { SEARCH_KEYWORDS_META } from "@/components/search-keywords";

const SITE_URL = "https://www.voomnetformation.ci";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "École de Formation Hôtellerie et Restauration à Abidjan" },
      {
        name: "description",
        content:
          "École de formation en hôtellerie et restauration à Abidjan, Côte d'Ivoire : cuisine, service, réception et management, pour étudiants et professionnels.",
      },
      {
        name: "keywords",
        content:
          "formation hôtellerie Côte d'Ivoire, école restauration Abidjan, certification internationale hôtellerie, cabinet de formation, " +
          SEARCH_KEYWORDS_META,
      },
      { property: "og:title", content: "École de Formation Hôtellerie et Restauration à Abidjan" },
      {
        property: "og:description",
        content:
          "École de formation en hôtellerie et restauration à Abidjan, Côte d'Ivoire : cuisine, service, réception et management, pour étudiants et professionnels.",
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
