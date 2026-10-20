import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { candidatureSchema } from "./mail.functions";
import { neonSql } from "./neon.server";

export const STATUTS = ["nouveau", "contacté", "inscrit", "refusé"] as const;

export type Candidature = {
  id: string;
  nom: string;
  prenoms: string;
  date_naissance: string | null;
  lieu_naissance: string | null;
  nationalite: string | null;
  niveau_etude: string | null;
  sexe: string | null;
  adresse: string | null;
  ville: string | null;
  email: string;
  telephone: string;
  telephone_secondaire: string | null;
  specialisation: string;
  statut: string;
  created_at: string;
};

/**
 * Admin access still relies on the existing Supabase login and its `user_roles`
 * table; only the candidature data lives in Neon.
 */
const requireAdmin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
  const supabaseKey =
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !supabaseKey) throw new Error("Supabase auth is not configured");

  const token = getRequest()?.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) throw new Error("Unauthorized");

  const supabase = createClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}`, apikey: supabaseKey } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) throw new Error("Unauthorized");

  const { data: roles, error: rolesError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .eq("role", "admin");
  if (rolesError || !roles?.length) throw new Error("Forbidden");

  return next();
});

export const saveCandidature = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => candidatureSchema.parse(input))
  .handler(async ({ data }) => {
    const [row] = await neonSql(
      `INSERT INTO candidatures (nom, prenoms, date_naissance, lieu_naissance, nationalite, niveau_etude, sexe,
        adresse, ville, email, telephone, telephone_secondaire, specialisation)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [data.nom, data.prenoms, data.date_naissance || null, data.lieu_naissance ?? null,
        data.nationalite ?? null, data.niveau_etude ?? null, data.sexe ?? null,
        data.adresse ?? null, data.ville ?? null, data.email, data.telephone,
        data.telephone_secondaire ?? null, data.specialisation],
    );
    return { id: row?.["id"] as string };
  });

export const listCandidatures = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const rows = await neonSql(
      `SELECT id, nom, prenoms, to_char(date_naissance, 'YYYY-MM-DD') AS date_naissance,
        lieu_naissance, nationalite, niveau_etude, sexe, adresse, ville, email, telephone,
        telephone_secondaire, specialisation, statut, created_at
       FROM candidatures ORDER BY created_at DESC LIMIT 2000`,
    );
    return rows.map((r) => ({
      ...r,
      created_at: new Date(r["created_at"] as string).toISOString(),
    })) as Candidature[];
  });

export const updateCandidatureStatut = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), statut: z.enum(STATUTS) }).parse(input),
  )
  .handler(async ({ data }) => {
    await neonSql("UPDATE candidatures SET statut = $1 WHERE id = $2", [data.statut, data.id]);
    return { ok: true as const };
  });
