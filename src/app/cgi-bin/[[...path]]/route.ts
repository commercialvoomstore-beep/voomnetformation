export function GET() {
  return new Response(null, {
    status: 308,
    headers: {
      Location: "/",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
