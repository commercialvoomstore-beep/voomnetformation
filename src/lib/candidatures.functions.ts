"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { candidatureSchema } from "./candidature-schema";
import { STATUTS, type Candidature } from "./candidature-types";
import { neonSql } from "./neon.server";

/**
 * Admin access still relies on the existing Supabase login and its `user_roles`
 * table; only the candidature data lives in Neon.
 */
async function requireAdmin(token: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) throw new Error("Supabase auth is not configured");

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
}

export async function saveCandidature({ data: input }: { data: unknown }) {
  const data = candidatureSchema.parse(input);
  const [row] = await neonSql(
    `INSERT INTO candidatures (nom, prenoms, date_naissance, lieu_naissance, nationalite, niveau_etude, sexe,
        adresse, ville, email, telephone, telephone_secondaire, specialisation)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
    [
      data.nom,
      data.prenoms,
      data.date_naissance || null,
      data.lieu_naissance ?? null,
      data.nationalite ?? null,
      data.niveau_etude ?? null,
      data.sexe ?? null,
      data.adresse ?? null,
      data.ville ?? null,
      data.email,
      data.telephone,
      data.telephone_secondaire ?? null,
      data.specialisation,
    ],
  );
  return { id: row?.["id"] as string };
}

export async function listCandidatures({ accessToken }: { accessToken: string }) {
  await requireAdmin(accessToken);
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
}

export async function updateCandidatureStatut({
  accessToken,
  data: input,
}: {
  accessToken: string;
  data: unknown;
}) {
  await requireAdmin(accessToken);
  const data = z.object({ id: z.string().uuid(), statut: z.enum(STATUTS) }).parse(input);
  await neonSql("UPDATE candidatures SET statut = $1 WHERE id = $2", [data.statut, data.id]);
  return { ok: true as const };
}
