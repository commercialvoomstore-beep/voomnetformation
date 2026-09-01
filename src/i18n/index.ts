import en from "./en.json";
import es from "./es.json";
import pt from "./pt.json";
import ar from "./ar.json";
import zh from "./zh.json";
import hi from "./hi.json";
import bn from "./bn.json";
import ru from "./ru.json";
import ur from "./ur.json";

export type LangCode = "fr" | "en" | "es" | "pt" | "ar" | "zh" | "hi" | "bn" | "ru" | "ur";

export const LANGUAGES: { code: LangCode; label: string; flag: string; cc: string; dir: "ltr" | "rtl" }[] = [
  { code: "fr", label: "Français", flag: "🇫🇷", cc: "fr", dir: "ltr" },
  { code: "en", label: "English", flag: "🇬🇧", cc: "gb", dir: "ltr" },
  { code: "es", label: "Español", flag: "🇪🇸", cc: "es", dir: "ltr" },
  { code: "pt", label: "Português", flag: "🇵🇹", cc: "pt", dir: "ltr" },
  { code: "ar", label: "العربية", flag: "🇸🇦", cc: "sa", dir: "rtl" },
  { code: "zh", label: "中文", flag: "🇨🇳", cc: "cn", dir: "ltr" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳", cc: "in", dir: "ltr" },
  { code: "bn", label: "বাংলা", flag: "🇧🇩", cc: "bd", dir: "ltr" },
  { code: "ru", label: "Русский", flag: "🇷🇺", cc: "ru", dir: "ltr" },
  { code: "ur", label: "اردو", flag: "🇵🇰", cc: "pk", dir: "rtl" },
];

export const DICTIONARIES: Record<Exclude<LangCode, "fr">, Record<string, string>> = {
  en: en as Record<string, string>,
  es: es as Record<string, string>,
  pt: pt as Record<string, string>,
  ar: ar as Record<string, string>,
  zh: zh as Record<string, string>,
  hi: hi as Record<string, string>,
  bn: bn as Record<string, string>,
  ru: ru as Record<string, string>,
  ur: ur as Record<string, string>,
};

/** ISO country code -> preferred site language. */
const COUNTRY_LANG: Record<string, LangCode> = {
  // Francophone
  CI: "fr", FR: "fr", BE: "fr", CH: "fr", CA: "fr", SN: "fr", ML: "fr", BF: "fr",
  TG: "fr", BJ: "fr", NE: "fr", GN: "fr", CM: "fr", GA: "fr", CG: "fr", CD: "fr",
  MG: "fr", MA: "fr", TN: "fr", DZ: "fr", HT: "fr", LU: "fr", MC: "fr",
  // Spanish
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es", EC: "es",
  UY: "es", PY: "es", BO: "es", CR: "es", CU: "es", DO: "es", GT: "es", HN: "es",
  NI: "es", PA: "es", SV: "es",
  // Portuguese
  PT: "pt", BR: "pt", AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", TL: "pt",
  // Arabic
  SA: "ar", AE: "ar", QA: "ar", KW: "ar", BH: "ar", OM: "ar", EG: "ar", JO: "ar",
  LB: "ar", IQ: "ar", SY: "ar", YE: "ar", LY: "ar", SD: "ar", PS: "ar",
  // Chinese
  CN: "zh", TW: "zh", HK: "zh", MO: "zh", SG: "zh",
  // Hindi / Bengali / Urdu
  IN: "hi", BD: "bn", PK: "ur",
  // Russian
  RU: "ru", BY: "ru", KZ: "ru", KG: "ru", TJ: "ru", UZ: "ru", AM: "ru", AZ: "ru", MD: "ru",
};

export function langFromCountry(country?: string | null): LangCode {
  if (!country) return "fr";
  return COUNTRY_LANG[country.toUpperCase()] ?? "en";
}

export function langFromBrowser(): LangCode | null {
  if (typeof navigator === "undefined") return null;
  const codes = (navigator.languages ?? [navigator.language]).filter(Boolean);
  for (const raw of codes) {
    const base = raw.slice(0, 2).toLowerCase() as LangCode;
    if (LANGUAGES.some((l) => l.code === base)) return base;
  }
  return null;
}

export const STORAGE_KEY = "voomnet.lang";
