import type { NextConfig } from "next";


// The VITE_* / SUPABASE_* names of the previous setup keep working.
const firstOf = (...names: string[]) => names.map((name) => process.env[name]).find(Boolean) ?? "";

const nextConfig: NextConfig = {
  output: "standalone",
  // Public values only: they are copied into the browser bundle at build time.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: firstOf(
      "NEXT_PUBLIC_SUPABASE_URL",
      "VITE_SUPABASE_URL",
      "SUPABASE_URL",
    ),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: firstOf(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      "VITE_SUPABASE_PUBLISHABLE_KEY",
      "SUPABASE_PUBLISHABLE_KEY",
    ),
    NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY: firstOf(
      "NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY",
      "VITE_WEB3FORMS_ACCESS_KEY",
    ),
  },
  // Trainer applications carry up to two 1.5 MB files, base64 encoded.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // Always send title and meta tags in <head>, for every visitor and crawler.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "voomnetformation.ci" }],
        destination: "https://www.voomnetformation.ci/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
