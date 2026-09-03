import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";

const SITE_URL = "https://www.voomnetformation.ci";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "École d'Hôtellerie et Restauration Côte d'Ivoire | Voomnet Formation" },
      {
        name: "description",
        content:
          "Devenez un professionnel de l'hôtellerie en Côte d'Ivoire. Double certification internationale et stage de 6 mois garanti. Intégrez l'élite à Abidjan.",
      },
      {
        name: "keywords",
        content: "formation hôtellerie Côte d'Ivoire, école restauration Abidjan, certification internationale hôtellerie, cabinet de formation",
      },
      { property: "og:title", content: "École d'Hôtellerie et Restauration Côte d'Ivoire | Voomnet Formation" },
      {
        property: "og:description",
        content:
          "Devenez un professionnel de l'hôtellerie en Côte d'Ivoire. Double certification internationale et stage de 6 mois garanti. Intégrez l'élite à Abidjan.",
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
