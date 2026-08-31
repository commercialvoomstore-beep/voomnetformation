import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Institut d'Excellence Hôtellerie & Restauration — VOOMNET Formation" },
      {
        name: "description",
        content:
          "Formations en hôtellerie, restauration, réception et anglais professionnel. Double certification internationale et stage garanti. Candidatures ouvertes en Côte d'Ivoire, Sénégal, Mali, Burkina Faso, Bénin, Togo, Ghana, Nigeria, Guinée et dans toute l'Afrique de l'Ouest.",
      },
      { property: "og:title", content: "Institut d'Excellence Hôtellerie & Restauration — VOOMNET Formation" },
      {
        property: "og:description",
        content:
          "Former l'élite africaine de l'hospitalité : hébergement, restauration, réception, langues. Double certification internationale.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SiteApp,
});
