// Identité de la plateforme : à modifier ici uniquement.
export const SITE = {
  nom: "TalentHôtel CI",
  slogan: "Agence de placement en hôtellerie-restauration",
  signature: "Ensemble pour une hôtellerie-restauration de qualité à Abidjan",
  ville: "Abidjan, Côte d'Ivoire",
  email: "contact@talenthotel.ci",
  telephone: "+225 07 00 00 00 00",
  adresse: "Plateau, Avenue Chardy — Abidjan",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "2250700000000",
} as const;

export function lienWhatsApp(message?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
