import { createFileRoute } from "@tanstack/react-router";

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.voomnetformation.ci/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://www.voomnetformation.ci/formations</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://www.voomnetformation.ci/formations/hebergement</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/formations/restauration</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/formations/reception</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/formations/langues</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/metiers</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://www.voomnetformation.ci/metiers/management</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/metiers/agents-maitrise</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/gouvernante</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/valet-femme-chambre</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/equipier-etage</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/serveur-hotesse</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/maitre-hotel</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/commis-cuisine</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/bar-mixology</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/receptionniste</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/audit-nuit</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/concierge</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/metier/anglais-tourisme-hotellerie</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/tarifs</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/a-propos</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://www.voomnetformation.ci/faq</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://www.voomnetformation.ci/contact</loc><changefreq>monthly</changefreq><priority>0.9</priority></url>
</urlset>`;

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(SITEMAP, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        }),
    },
  },
});
