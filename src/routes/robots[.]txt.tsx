import { createFileRoute } from "@tanstack/react-router";

const ROBOTS = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /auth
Disallow: /_next/

Sitemap: https://www.voomnetformation.ci/sitemap.xml
`;

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(ROBOTS, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=86400, s-maxage=86400",
          },
        }),
    },
  },
});
