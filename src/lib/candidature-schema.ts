import { z } from "zod";

const optional = (max: number) => z.string().trim().max(max).nullable().optional();

export const candidatureSchema = z.object({
  nom: z.string().trim().min(1).max(100),
  prenoms: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(255),
  telephone: z.string().trim().min(1).max(30),
  telephone_secondaire: optional(30),
  date_naissance: optional(20),
  lieu_naissance: optional(120),
  nationalite: optional(80),
  sexe: optional(10),
  adresse: optional(200),
  ville: optional(100),
  niveau_etude: optional(100),
  specialisation: z.string().trim().min(1).max(200),
});
