const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 150000 → « 150 000 FCFA » */
export function formatFCFA(montant: number | null | undefined) {
  if (montant == null) return "—";
  return `${fcfa.format(montant).replace(/ | /g, " ")} FCFA`;
}

export function formatSalaire(min?: number | null, max?: number | null) {
  if (min && max && min !== max) return `${formatFCFA(min)} – ${formatFCFA(max)}`;
  if (min || max) return formatFCFA(min ?? max);
  return "Selon profil";
}

const dateCourte = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Africa/Abidjan",
});
const dateLongue = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Abidjan",
});

export const formatDate = (d: Date | string) => dateCourte.format(new Date(d));
export const formatDateHeure = (d: Date | string) => dateLongue.format(new Date(d));

/** « Aujourd'hui », « Hier », « Il y a 3 jours » */
export function depuis(d: Date | string) {
  const jours = Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000);
  if (jours <= 0) return "Aujourd'hui";
  if (jours === 1) return "Hier";
  if (jours < 30) return `Il y a ${jours} jours`;
  const mois = Math.floor(jours / 30);
  return mois === 1 ? "Il y a 1 mois" : `Il y a ${mois} mois`;
}

/** « Koné Awa » → « KA » */
export function initiales(...noms: (string | null | undefined)[]) {
  return noms
    .filter(Boolean)
    .map((n) => n!.trim()[0]?.toUpperCase())
    .join("")
    .slice(0, 2);
}

/** Normalise un numéro ivoirien vers +225XXXXXXXXXX */
export function normaliserTelephone(brut: string) {
  const chiffres = brut.replace(/[^\d]/g, "");
  if (chiffres.startsWith("225") && chiffres.length === 13) return `+${chiffres}`;
  if (chiffres.length === 10) return `+225${chiffres}`;
  return brut.trim();
}

export function formatTelephone(tel?: string | null) {
  if (!tel) return "—";
  const m = tel.match(/^\+225(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);
  return m ? `+225 ${m.slice(1).join(" ")}` : tel;
}

/** Nombre de jours écoulés depuis une date. */
export function joursDepuis(d: Date | string) {
  return Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000);
}

/** Date située `n` jours dans le passé. */
export function ilYaJours(n: number) {
  return new Date(Date.now() - n * 86_400_000);
}
