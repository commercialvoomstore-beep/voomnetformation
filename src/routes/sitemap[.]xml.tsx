import { createFileRoute } from "@tanstack/react-router";

// lastmod is regenerated on every server start so Googlebot always sees a
// fresh modification date, reinforcing the daily changefreq crawl hint below.
const LASTMOD = new Date().toISOString().slice(0, 10);

const buildUrl = (path: string, changefreq: string, priority: string) =>
  `  <url><loc>https://www.voomnetformation.ci${path}</loc><lastmod>${LASTMOD}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${buildUrl("/", "daily", "1.0")}
${buildUrl("/formations", "daily", "0.9")}
${buildUrl("/formations/hebergement", "weekly", "0.8")}
${buildUrl("/formations/restauration", "weekly", "0.8")}
${buildUrl("/formations/reception", "weekly", "0.8")}
${buildUrl("/formations/langues-communication", "weekly", "0.8")}
${buildUrl("/metiers", "daily", "0.9")}
${buildUrl("/metiers/management", "weekly", "0.8")}
${buildUrl("/metiers/agents-maitrise", "weekly", "0.8")}
${buildUrl("/metier/gouvernante", "weekly", "0.7")}
${buildUrl("/metier/valet-femme-chambre", "weekly", "0.7")}
${buildUrl("/metier/directeur-hotel", "weekly", "0.7")}
${buildUrl("/metier/directeur-restaurant", "weekly", "0.7")}
${buildUrl("/metier/serveur-hotesse", "weekly", "0.7")}
${buildUrl("/metier/maitre-hotel", "weekly", "0.7")}
${buildUrl("/metier/cuisinier", "weekly", "0.7")}
${buildUrl("/metier/bar-mixology", "weekly", "0.7")}
${buildUrl("/metier/receptionniste", "weekly", "0.7")}
${buildUrl("/metier/audit-nuit", "weekly", "0.7")}
${buildUrl("/metier/anglais-tourisme-hotellerie", "weekly", "0.7")}
${buildUrl("/tarifs", "weekly", "0.8")}
${buildUrl("/a-propos", "weekly", "0.8")}
${buildUrl("/faq", "weekly", "0.7")}
${buildUrl("/contact", "daily", "0.9")}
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
