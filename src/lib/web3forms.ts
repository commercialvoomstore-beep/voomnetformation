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

// Web3Forms free plan only accepts browser submissions, so this runs client-side.
// The access key is public by design: it can only send to the key owner's mailbox.
export async function sendCandidatureNotification(data: Candidature) {
  const accessKey = import.meta.env["VITE_WEB3FORMS_ACCESS_KEY"];
  if (!accessKey) throw new Error("VITE_WEB3FORMS_ACCESS_KEY is not configured");

  const body: Record<string, string> = {
    access_key: accessKey,
    subject: `Nouvelle candidature - ${data["nom"]} ${data["prenoms"]} (${data["specialisation"]})`,
    from_name: "Site VOOMNET Formation",
    replyto: String(data["email"] ?? ""),
  };
  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    if (data[key]) body[label] = String(data[key]);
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
