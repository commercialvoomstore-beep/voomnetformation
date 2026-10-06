import { createFileRoute } from "@tanstack/react-router";

// lastmod is regenerated on every server start so Googlebot always sees a
// fresh modification date, reinforcing the daily changefreq crawl hint below.
const LASTMOD = new Date().toISOString().slice(0, 10);

const SITE_URL = "https://www.voomnetformation.ci";

const PAGES: Array<[path: string, changefreq: string, priority: string]> = [
  ["/", "daily", "1.0"],
  ["/formations", "daily", "0.9"],
  ["/formations/hebergement", "weekly", "0.8"],
  ["/formations/restauration", "weekly", "0.8"],
  ["/formations/reception", "weekly", "0.8"],
  ["/formations/langues-communication", "weekly", "0.8"],
  ["/metiers", "daily", "0.9"],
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
  ["/metier/receptionniste", "weekly", "0.7"],
  ["/metier/audit-nuit", "weekly", "0.7"],
  ["/metier/anglais-tourisme-hotellerie", "weekly", "0.7"],
  ["/metier/anglais-debutant", "weekly", "0.6"],
  ["/metier/anglais-intermediaire", "weekly", "0.6"],
  ["/tarifs", "weekly", "0.8"],
  ["/meilleures-ecoles-hotellerie-restauration-cote-ivoire", "weekly", "0.8"],
  ["/a-propos", "weekly", "0.8"],
  ["/faq", "weekly", "0.7"],
  ["/contact", "daily", "0.9"],
];

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  ([path, changefreq, priority]) =>
    `  <url><loc>${SITE_URL}${path}</loc><lastmod>${LASTMOD}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`,
).join("\n")}
</urlset>`;

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(SITEMAP, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            // 3-day cache so any CDN/edge cache in front of the site is
            // forced to refetch the sitemap at least every 3 days, matching
            // the requested revisit cadence.
            "Cache-Control": "public, max-age=259200, s-maxage=259200, must-revalidate",
          },
        }),
    },
  },
});
