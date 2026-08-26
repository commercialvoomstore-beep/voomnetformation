import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Institut d'Excellence Hôtellerie & Restauration" },
      {
        name: "description",
        content:
          "Formations en hôtellerie, restauration, réception et anglais professionnel. Double certification internationale et stage de 6 mois garanti.",
      },
      { property: "og:title", content: "Institut d'Excellence Hôtellerie & Restauration" },
      {
        property: "og:description",
        content:
          "Former l'élite africaine de l'hospitalité : hébergement, restauration, réception, langues.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SiteApp,
});
