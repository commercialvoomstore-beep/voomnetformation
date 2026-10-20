import { createFileRoute } from "@tanstack/react-router";

// Pas de <lastmod> : aucune date de modification fiable par page n'existe,
// et une date régénérée à chaque démarrage induirait Google en erreur.
const SITE_URL = "https://www.voomnetformation.ci";

const PAGES: Array<[path: string, changefreq: string, priority: string]> = [
  ["/", "weekly", "1.0"],
  ["/formations", "weekly", "0.9"],
  ["/formations/hebergement", "weekly", "0.8"],
  ["/formations/restauration", "weekly", "0.8"],
  ["/formations/reception", "weekly", "0.8"],
  ["/formations/langues-communication", "weekly", "0.8"],
  ["/metiers", "weekly", "0.9"],
  ["/metiers/management", "weekly", "0.8"],
  ["/metiers/agents-maitrise", "weekly", "0.8"],
  ["/metiers/langues-communication", "weekly", "0.8"],
  ["/metier/directeur-hotel", "weekly", "0.7"],
  ["/metier/gouvernante", "weekly", "0.7"],
  ["/metier/valet-femme-chambre", "weekly", "0.7"],
  ["/metier/directeur-restaurant", "weekly", "0.7"],
  ["/metier/maitre-hotel", "weekly", "0.7"],
  ["/metier/serveur-hotesse", "weekly", "0.7"],
  ["/metier/cuisinier", "weekly", "0.7"],
  ["/metier/bar-mixology", "weekly", "0.7"],
  ["/metier/audit-nuit", "weekly", "0.7"],
  ["/metier/anglais-tourisme-hotellerie", "weekly", "0.7"],
  ["/tarifs", "weekly", "0.8"],
  ["/meilleures-ecoles-hotellerie-restauration-cote-ivoire", "weekly", "0.8"],
  ["/a-propos", "weekly", "0.8"],
  ["/faq", "weekly", "0.7"],
  ["/contact", "weekly", "0.9"],
  ["/rendez-vous", "weekly", "0.8"],
  ["/devenir-formateur", "weekly", "0.7"],
];

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  ([path, changefreq, priority]) =>
    `  <url><loc>${SITE_URL}${path}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`,
).join("\n")}
</urlset>`;

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(SITEMAP, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            // Cache d'une semaine, aligné sur la cadence de visite demandée.
            "Cache-Control": "public, max-age=604800, s-maxage=604800, must-revalidate",
          },
        }),
    },
  },
});
