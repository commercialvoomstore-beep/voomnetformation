import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [
      { title: "Tarifs des formations — VOOMNET Formation" },
      {
        name: "description",
        content:
          "Découvrez les tarifs des formations professionnelles en hôtellerie, restauration, réception et bar/mixology proposées par VOOMNET Formation. Investissement transparent et certifiant.",
      },
      { property: "og:title", content: "Tarifs des formations — VOOMNET Formation" },
      {
        property: "og:description",
        content:
          "Tarifs transparents des formations certifiantes VOOMNET : hôtellerie, restauration, réception et mixologie.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TarifsPage,
});

function TarifsPage() {
  return <SiteApp initialPage="tarifs" />;
}
