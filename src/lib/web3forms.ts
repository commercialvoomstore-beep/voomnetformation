const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

const FIELD_LABELS: Record<string, string> = {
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

type Candidature = Record<string, string | null | undefined>;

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

// Web3Forms free plan only accepts browser submissions, so this runs client-side.
// The access key is public by design: it can only send to the key owner's mailbox.
export async function sendCandidatureNotification(data: Candidature) {
  const accessKey = import.meta.env["VITE_WEB3FORMS_ACCESS_KEY"];
  if (!accessKey) throw new Error("VITE_WEB3FORMS_ACCESS_KEY is not configured");

  const formatted: Record<string, string> = {};
  for (const key of Object.keys(FIELD_LABELS)) {
    const raw = data[key];
    if (raw && String(raw).trim()) formatted[key] = formatValue(key, String(raw));
  }

  const fullName = [formatted["prenoms"], formatted["nom"]].filter(Boolean).join(" ");
  const body: Record<string, string> = {
    access_key: accessKey,
    subject: `Nouvelle candidature · ${fullName} — ${formatted["specialisation"] ?? "Formation"}`,
    from_name: "VOOMNET Formation · Candidatures",
    replyto: formatted["email"] ?? "",
  };
  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    if (formatted[key]) body[label] = formatted[key];
  }

  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const result = (await response.json()) as { success?: boolean; message?: string };
  if (!response.ok || !result.success) {
    throw new Error(`Web3Forms error ${response.status}: ${result.message ?? ""}`);
  }
}
