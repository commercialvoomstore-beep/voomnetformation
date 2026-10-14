export const FIELD_LABELS: Record<string, string> = {
  nom: "Nom",
  prenoms: "Prénoms",
  sexe: "Sexe",
  date_naissance: "Date de naissance",
  lieu_naissance: "Lieu de naissance",
  nationalite: "Nationalité",
  adresse: "Adresse",
  ville: "Ville",
  email: "Email",
  telephone: "Téléphone",
  telephone_secondaire: "Téléphone secondaire",
  niveau_etude: "Niveau d'étude",
  specialisation: "Formation choisie",
};

export type Candidature = Record<string, string | null | undefined>;

const capitalizeWords = (value: string) =>
  value
    .toLocaleLowerCase("fr-FR")
    .replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toLocaleUpperCase("fr-FR"));

const SEXE_LABELS: Record<string, string> = { M: "Masculin", F: "Féminin" };

function formatValue(key: string, raw: string): string {
  const value = raw.trim();
  switch (key) {
    case "nom":
      return value.toLocaleUpperCase("fr-FR");
    case "prenoms":
    case "lieu_naissance":
    case "nationalite":
    case "ville":
    case "specialisation":
      return capitalizeWords(value);
    case "sexe":
      return SEXE_LABELS[value.toUpperCase()] ?? value;
    case "date_naissance": {
      const date = new Date(`${value}T00:00:00`);
      return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    }
    case "email":
      return value.toLowerCase();
    default:
      return value;
  }
}

export function formatCandidature(data: Candidature): Record<string, string> {
  const formatted: Record<string, string> = {};
  for (const key of Object.keys(FIELD_LABELS)) {
    const raw = data[key];
    if (raw && String(raw).trim()) formatted[key] = formatValue(key, String(raw));
  }
  return formatted;
}

export const candidatureFullName = (formatted: Record<string, string>) =>
  [formatted["prenoms"], formatted["nom"]].filter(Boolean).join(" ");

export const candidatureSubject = (formatted: Record<string, string>) =>
  `Nouvelle candidature · ${candidatureFullName(formatted)} — ${formatted["specialisation"] ?? "Formation"}`;
