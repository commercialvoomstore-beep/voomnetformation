"use server";

import { headers } from "next/headers";

/**
 * Detect the visitor's country from edge/CDN headers (Cloudflare, Vercel, etc.).
 * Returns an ISO-3166 alpha-2 code, or null when unavailable (e.g. local dev).
 */
export async function detectCountry() {
  const requestHeaders = await headers();
  const country =
    requestHeaders.get("cf-ipcountry") ??
    requestHeaders.get("x-vercel-ip-country") ??
    requestHeaders.get("x-country-code") ??
    requestHeaders.get("x-geo-country") ??
    null;

  if (!country || country === "XX" || country === "T1") return { country: null };
  return { country: country.toUpperCase() };
}
