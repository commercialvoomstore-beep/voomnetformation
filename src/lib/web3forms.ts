import {
  FIELD_LABELS,
  candidatureSubject,
  formatCandidature,
  type Candidature,
} from "./candidature-format";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

// Web3Forms free plan only accepts browser submissions, so this runs client-side.
// The access key is public by design: it can only send to the key owner's mailbox.
export async function sendCandidatureNotification(data: Candidature) {
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
  if (!accessKey) throw new Error("NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is not configured");

  const formatted = formatCandidature(data);
  const body: Record<string, string> = {
    access_key: accessKey,
    subject: candidatureSubject(formatted),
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
