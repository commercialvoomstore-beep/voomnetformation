import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/cgi-bin/$")({
  server: {
    handlers: {
      GET: () =>
        new Response(null, {
          status: 308,
          headers: {
            Location: "/",
            "Cache-Control": "public, max-age=86400, s-maxage=86400",
          },
        }),
    },
  },
});
