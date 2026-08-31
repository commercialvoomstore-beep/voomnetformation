import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

/**
 * Detect the visitor's country from edge/CDN headers (Cloudflare, Vercel, etc.).
 * Returns an ISO-3166 alpha-2 code, or null when unavailable (e.g. local dev).
 */
export const detectCountry = createServerFn({ method: "GET" }).handler(async () => {
  const country =
    getRequestHeader("cf-ipcountry") ??
    getRequestHeader("x-vercel-ip-country") ??
    getRequestHeader("x-country-code") ??
    getRequestHeader("x-geo-country") ??
    null;

  if (!country || country === "XX" || country === "T1") return { country: null };
  return { country: country.toUpperCase() };
});
