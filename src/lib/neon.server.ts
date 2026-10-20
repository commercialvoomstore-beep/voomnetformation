// Server-only access to the Neon database that stores candidatures and rendez-vous.
// On Lovable the linked Neon connector (NEON_API_KEY + LOVABLE_API_KEY) is used through
// the connector gateway; on Vercel, where only DATABASE_URL is set, the Neon driver is used.

type Row = Record<string, unknown>;

export async function neonSql(query: string, params: unknown[] = []): Promise<Row[]> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const neonKey = process.env["NEON_API_KEY"];
  if (lovableKey && neonKey) {
    const res = await fetch("https://connector-gateway.lovable.dev/neon/sql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": neonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, params }),
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`Neon ${res.status}: ${text.slice(0, 300)}`);
    return (JSON.parse(text).rows ?? []) as Row[];
  }
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("Neon is not configured (NEON_API_KEY or DATABASE_URL)");
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(url);
  return (await sql.query(query, params)) as Row[];
}
